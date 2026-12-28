import { CreatePaymentResult, Injector, LanguageCode, PaymentMethodHandler } from '@vendure/core';

import { getSettlingPayment, isRefused } from './services/barion-sync.service';
import { BarionService } from './services/barion.service';
import { PaymentStatus } from './types';

let barionService: BarionService;

/**
 * Records a Barion payment which the customer has already completed; `initiateBarionPayment` is
 * what starts one.
 *
 * This is the security boundary: anyone can call the shop API's `addPaymentToOrder` with any
 * metadata, so that is ignored. Only a payment which BarionSyncService has just fetched from Barion
 * is considered, and it is checked against the order as it is now.
 */
export const barionPaymentHandler = new PaymentMethodHandler({
    code: 'barion',
    description: [
        { languageCode: LanguageCode.en, value: 'Barion Payment Gateway' },
        { languageCode: LanguageCode.hu, value: 'Barion Fizetési Kapu' },
    ],
    args: {},

    init(injector: Injector) {
        barionService = injector.get(BarionService);
    },

    createPayment(ctx, order, amount): CreatePaymentResult {
        const payment = getSettlingPayment();
        if (!payment) {
            return { amount, state: 'Declined', errorMessage: 'Use syncBarionPayment to settle a Barion payment' };
        }
        if (
            payment.status === PaymentStatus.SUCCEEDED &&
            barionService.belongsToOrder(payment, order) &&
            barionService.coversOrder(payment, order) &&
            !isRefused(order, payment.paymentId)
        ) {
            return { amount, state: 'Settled', transactionId: payment.paymentId };
        }
        return {
            amount,
            state: 'Declined',
            errorMessage: `Barion payment (${payment.status}) cannot be accepted for order ${order.code}`,
        };
    },

    // Required by Vendure, but payments are only ever created as Settled or Declined.
    settlePayment() {
        return { success: false, errorMessage: 'Barion payments are settled when they are created' };
    },
});
