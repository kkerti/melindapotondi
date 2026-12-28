import { Injectable } from '@nestjs/common';
import {
    isGraphQlErrorResult,
    Logger,
    Order,
    OrderService,
    RequestContext,
    TransactionalConnection,
} from '@vendure/core';

import { loggerCtx } from '../constants';
import { PaymentStatus } from '../types';
import { BarionPaymentState, BarionService, PaymentStateError } from './barion.service';

export interface BarionSyncResult {
    status: 'SETTLED' | 'PENDING' | 'FAILED';
    orderCode: string;
    orderState?: string;
    message?: string;
}

const PAID_BUT_NOT_ACCEPTED =
    'A fizetés megérkezett, de a rendeléshez nem tudtuk hozzárendelni. Kérjük, ne fizess újra, hanem vedd fel velünk a kapcsolatot.';

/** Vendure refused to settle the order. Thrown to roll back the transaction. */
class SettlementRefusedError extends Error {}

/**
 * Brings an order in line with the state of its Barion payment. Both the storefront's return page
 * and Barion's callback end up here, in any order and possibly at the same time.
 */
@Injectable()
export class BarionSyncService {
    private readonly locks = new Map<string, Promise<unknown>>();

    constructor(
        private barionService: BarionService,
        private orderService: OrderService,
        private connection: TransactionalConnection,
    ) {}

    async sync(ctx: RequestContext, orderCode: string, rawPaymentId: string): Promise<BarionSyncResult> {
        // Barion accepts ids with and without hyphens, but returns them like this.
        const paymentId = rawPaymentId.replace(/-/g, '').toLowerCase();
        return this.withOrderLock(orderCode, async () => {
            // Ask before opening the transaction, so that it never waits for Barion. The payment
            // handler asks again, but gets this recent answer.
            const payment = await this.barionService.getPaymentState(paymentId);
            try {
                return await this.connection.withTransaction(ctx, txCtx =>
                    this.syncOrder(txCtx, orderCode, paymentId, payment),
                );
            } catch (e) {
                if (e instanceof SettlementRefusedError) {
                    this.logManualRefund(orderCode, paymentId, e.message);
                    const order = await this.orderService.findOneByCode(ctx, orderCode, []);
                    return { status: 'FAILED', orderCode, orderState: order?.state, message: PAID_BUT_NOT_ACCEPTED };
                }
                throw e;
            }
        });
    }

    private async syncOrder(
        ctx: RequestContext,
        orderCode: string,
        paymentId: string,
        payment: BarionPaymentState | PaymentStateError,
    ): Promise<BarionSyncResult> {
        const order = await this.orderService.findOneByCode(ctx, orderCode, ['payments']);
        if (!order) {
            return { status: 'FAILED', orderCode, message: 'A rendelés nem található.' };
        }
        const settledPayments = order.payments.filter(p => p.state === 'Settled');
        const result = { orderCode, orderState: order.state };
        if (settledPayments.some(p => p.transactionId === paymentId)) {
            return { ...result, status: 'SETTLED' };
        }

        const belongsToOrder = payment.success && this.barionService.belongsToOrder(payment, order);

        if (settledPayments.length) {
            if (belongsToOrder && payment.status === PaymentStatus.SUCCEEDED) {
                this.logManualRefund(orderCode, paymentId, 'the order was already paid with another payment');
            }
            return { ...result, status: 'SETTLED' };
        }
        if (!payment.success && !payment.notFound) {
            // Barion could not be asked, so the customer may well have paid.
            return { ...result, status: 'PENDING', message: 'A fizetés állapotát most nem tudjuk lekérdezni.' };
        }
        if (!belongsToOrder) {
            return { ...result, status: 'FAILED', message: 'Ez a fizetés nem ehhez a rendeléshez tartozik.' };
        }
        switch (payment.status) {
            case PaymentStatus.SUCCEEDED:
                break;
            case PaymentStatus.CANCELED:
            case PaymentStatus.FAILED:
            case PaymentStatus.EXPIRED:
                return { ...result, status: 'FAILED' };
            default:
                return { ...result, status: 'PENDING' };
        }

        if (!this.barionService.coversOrder(payment, order)) {
            throw new SettlementRefusedError(
                `${payment.total} ${payment.currency} was paid, but the order total is now ${
                    order.totalWithTax / 100
                } ${order.currencyCode}`,
            );
        }
        if (order.state === 'AddingItems') {
            // The customer unlocked the order after starting the payment.
            assertAccepted(await this.orderService.transitionToState(ctx, order.id, 'ArrangingPayment'));
        }
        const paidOrder = assertAccepted(
            await this.orderService.addPaymentToOrder(ctx, order.id, { method: 'barion', metadata: { paymentId } }),
        );
        return { status: 'SETTLED', orderCode, orderState: paidOrder.state };
    }

    private logManualRefund(orderCode: string, paymentId: string, reason: string) {
        Logger.error(
            `MANUAL REFUND NEEDED: Barion payment ${paymentId} for order ${orderCode} succeeded but was not settled: ${reason}`,
            loggerCtx,
        );
    }

    /** Runs the work after any earlier work for the same order has finished. */
    private async withOrderLock<T>(orderCode: string, work: () => Promise<T>): Promise<T> {
        const previous = this.locks.get(orderCode) ?? Promise.resolve();
        const current = previous.catch(() => undefined).then(work);
        this.locks.set(orderCode, current);
        try {
            return await current;
        } finally {
            if (this.locks.get(orderCode) === current) {
                this.locks.delete(orderCode);
            }
        }
    }
}

type OrderResult = Awaited<ReturnType<OrderService['transitionToState'] | OrderService['addPaymentToOrder']>>;

function assertAccepted(result: OrderResult): Order {
    if (!isGraphQlErrorResult(result)) {
        return result;
    }
    if ('transitionError' in result) {
        throw new SettlementRefusedError(result.transitionError);
    }
    throw new SettlementRefusedError('paymentErrorMessage' in result ? result.paymentErrorMessage : result.message);
}
