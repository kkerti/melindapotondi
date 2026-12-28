import { Injectable } from '@nestjs/common';
import {
    assertFound,
    isGraphQlErrorResult,
    Logger,
    Order,
    OrderService,
    RequestContext,
    TransactionalConnection,
} from '@vendure/core';
import { AsyncLocalStorage } from 'async_hooks';

import { loggerCtx } from '../constants';
import { PaymentStatus } from '../types';
import { BarionPaymentState, BarionService, normalizePaymentId, PaymentStateError } from './barion.service';

export interface BarionSyncResult {
    status: 'SETTLED' | 'PENDING' | 'FAILED';
    orderCode: string;
    orderState?: string;
    barionStatus?: string;
    message?: string;
}

const PAID_BUT_NOT_ACCEPTED =
    'A fizetés megérkezett, de a rendeléshez nem tudtuk hozzárendelni. Kérjük, ne fizess újra, hanem vedd fel velünk a kapcsolatot.';

/** The payment is not for what the order costs, so it can never be accepted. Rolls back the transaction. */
class SettlementRefusedError extends Error {}

const settlingPayment = new AsyncLocalStorage<BarionPaymentState>();

/**
 * The payment which BarionSyncService is adding to an order right now, for the payment handler.
 * Undefined when the handler was called in any other way, like the public `addPaymentToOrder`.
 */
export function getSettlingPayment(): BarionPaymentState | undefined {
    return settlingPayment.getStore();
}

export function isRefused(order: Order, paymentId: string): boolean {
    return refusedPaymentIds(order).includes(paymentId);
}

function refusedPaymentIds(order: Order): string[] {
    return (order.customFields as { barionRefusedPaymentIds?: string[] | null }).barionRefusedPaymentIds ?? [];
}

/**
 * Brings an order in line with the state of its Barion payment. Both the storefront's return page
 * and Barion's callback end up here, in any order and possibly at the same time. This is the only
 * way to settle a Barion payment, so the lock per order covers every settlement.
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
        const paymentId = normalizePaymentId(rawPaymentId);
        return this.withOrderLock(orderCode, async () => {
            // Ask before opening the transaction, so that it never waits for Barion.
            const payment = await this.barionService.getPaymentState(paymentId);
            const barionStatus = payment.success ? payment.status : undefined;
            try {
                const result = await this.connection.withTransaction(ctx, txCtx =>
                    this.syncOrder(txCtx, orderCode, paymentId, payment),
                );
                return { ...result, barionStatus };
            } catch (e) {
                if (e instanceof SettlementRefusedError) {
                    // With the outer ctx, because the transaction was rolled back.
                    const order = await this.refuse(ctx, orderCode, paymentId, e.message);
                    return {
                        status: 'FAILED',
                        orderCode,
                        orderState: order.state,
                        barionStatus,
                        message: PAID_BUT_NOT_ACCEPTED,
                    };
                }
                // Nothing was changed, so the next attempt can still settle the order.
                Logger.error(
                    `Could not sync Barion payment ${paymentId} (${barionStatus}) for order ${orderCode}: ${String(e)}`,
                    loggerCtx,
                );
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
            if (belongsToOrder && payment.status === PaymentStatus.SUCCEEDED && !isRefused(order, paymentId)) {
                await this.refuse(ctx, orderCode, paymentId, 'the order was already paid with another payment');
            }
            return { ...result, status: 'SETTLED' };
        }
        if (isRefused(order, paymentId)) {
            return { ...result, status: 'FAILED', message: PAID_BUT_NOT_ACCEPTED };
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
            await settlingPayment.run(payment, () =>
                this.orderService.addPaymentToOrder(ctx, order.id, { method: 'barion', metadata: {} }),
            ),
        );
        if (paidOrder.state !== 'PaymentSettled') {
            // The customer unlocked the order while the payment was being added.
            throw new Error(`The order is ${paidOrder.state} after adding the payment`);
        }
        return { status: 'SETTLED', orderCode, orderState: paidOrder.state };
    }

    /** Makes sure that the payment is never accepted later, then asks for a refund. */
    private async refuse(ctx: RequestContext, orderCode: string, paymentId: string, reason: string): Promise<Order> {
        const order = await assertFound(this.orderService.findOneByCode(ctx, orderCode, []));
        // Updates this one column only, so that it cannot overwrite a simultaneous cart change.
        await this.connection.getRepository(ctx, Order).update(order.id, {
            customFields: { barionRefusedPaymentIds: [...refusedPaymentIds(order), paymentId] },
        });
        Logger.error(
            `MANUAL REFUND NEEDED: Barion payment ${paymentId} for order ${orderCode} succeeded but was not settled: ${reason}`,
            loggerCtx,
        );
        return order;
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

/** Throws a plain error for a retry: the order may just have been in the wrong state for a moment. */
function assertAccepted(result: OrderResult): Order {
    if (!isGraphQlErrorResult(result)) {
        return result;
    }
    if ('transitionError' in result) {
        throw new Error(result.transitionError);
    }
    throw new Error('paymentErrorMessage' in result ? result.paymentErrorMessage : result.message);
}
