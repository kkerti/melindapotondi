import { CreatePaymentResult, Injector, LanguageCode, PaymentMethodHandler } from '@vendure/core';

import { BarionService } from './services/barion.service';
import { PaymentStatus } from './types';

let barionService: BarionService;

/**
 * Records a Barion payment which the customer has already completed; `initiateBarionPayment` is
 * what starts one.
 *
 * This is the security boundary: anyone can call the shop API's `addPaymentToOrder` with any
 * metadata, so nothing but the payment id is taken from there and everything is checked with Barion.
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

    async createPayment(ctx, order, amount, args, metadata): Promise<CreatePaymentResult> {
        const payment = await barionService.getPaymentState(metadata.paymentId);
        if (
            payment.success &&
            payment.status === PaymentStatus.SUCCEEDED &&
            barionService.belongsToOrder(payment, order) &&
            barionService.coversOrder(payment, order)
        ) {
            return { amount, state: 'Settled', transactionId: payment.paymentId };
        }
        return {
            amount,
            state: 'Declined',
            errorMessage: payment.success
                ? `Barion payment (${payment.status}) does not cover order ${order.code}`
                : payment.error,
        };
    },

    // Required by Vendure, but payments are only ever created as Settled or Declined.
    settlePayment() {
        return { success: false, errorMessage: 'Barion payments are settled when they are created' };
    },
});
