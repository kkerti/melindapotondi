import { Inject, Injectable } from '@nestjs/common';
import { Logger, Order, RequestContext } from '@vendure/core';
import { VENDURE_BARION_PLUGIN_OPTIONS, loggerCtx } from '../constants';
import {
    BarionPaymentStartRequest,
    Currency,
    isBarionError,
    isPaymentStartResponse,
    isPaymentStateResponse,
    Item,
    Locale,
    PaymentStatus,
    PaymentTransaction,
    PaymentType,
    PluginInitOptions,
} from '../types';

const BARION_API_SANDBOX = 'https://api.test.barion.com';
const BARION_API_PRODUCTION = 'https://api.barion.com';

export interface StartPaymentResult {
    success: boolean;
    paymentId?: string;
    gatewayUrl?: string;
    error?: string;
}

export interface BarionPaymentState {
    success: true;
    paymentId: string;
    status: PaymentStatus;
    paymentRequestId: string;
    total: number;
    currency: string;
}

export interface PaymentStateError {
    success: false;
    error: string;
    /** Barion does not know this payment, as opposed to not being able to answer. */
    notFound: boolean;
}

const START_TIMEOUT_MS = 10_000;

/** Short, because Barion waits at most 15 seconds for an answer to its callback. */
const STATE_TIMEOUT_MS = 5_000;

/** Barion answers 429 when the same payment is queried more than once within 5 seconds. */
const STATE_QUERY_INTERVAL_MS = 5_500;

/** Payment ids are valid with and without hyphens, in any case. This is the form we store and compare. */
export function normalizePaymentId(paymentId: string): string {
    return paymentId.replace(/-/g, '').toLowerCase();
}

/** Converts Vendure's minor units. Barion rejects fractions of a forint. */
function toBarionAmount(amount: number, currencyCode: string): number {
    return currencyCode === 'HUF' ? Math.round(amount / 100) : amount / 100;
}

@Injectable()
export class BarionService {
    private readonly apiBaseUrl: string;
    private readonly recentStates = new Map<string, BarionPaymentState>();

    constructor(@Inject(VENDURE_BARION_PLUGIN_OPTIONS) private options: PluginInitOptions) {
        this.apiBaseUrl = options.sandbox ? BARION_API_SANDBOX : BARION_API_PRODUCTION;
        Logger.info(`Barion service initialized with ${options.sandbox ? 'SANDBOX' : 'PRODUCTION'} mode`, loggerCtx);
    }

    /**
     * Start a Barion payment for the given order
     */
    async startPayment(ctx: RequestContext, order: Order): Promise<StartPaymentResult> {
        const amount = (value: number) => toBarionAmount(value, order.currencyCode);
        // belongsToOrder() relies on this format.
        const paymentRequestId = `${order.code}-${Date.now()}`;

        // Map order lines to Barion items
        const items: Item[] = order.lines.map(line => ({
            name: line.productVariant.name,
            description: line.productVariant.sku || line.productVariant.name,
            quantity: line.quantity,
            unit: 'db',
            unitPrice: amount(line.proratedUnitPriceWithTax),
            itemTotal: amount(line.proratedLinePriceWithTax),
            sku: line.productVariant.sku || undefined,
        }));

        // Add shipping as an item if present
        if (order.shippingWithTax > 0) {
            items.push({
                name: 'Szállítás',
                description: 'Szállítási költség',
                quantity: 1,
                unit: 'db',
                unitPrice: amount(order.shippingWithTax),
                itemTotal: amount(order.shippingWithTax),
            });
        }

        // Create the main transaction
        const transaction: PaymentTransaction = {
            posTransactionId: order.code,
            payee: this.options.payeeEmail,
            total: amount(order.totalWithTax),
            items,
        };

        // Determine locale from context
        const locale = this.mapLocale(ctx.languageCode);

        const cardHolderName = [order.customer?.firstName, order.customer?.lastName]
            .filter(Boolean)
            .join(' ');

        // Build the payment request
        const request: BarionPaymentStartRequest = {
            POSKey: this.options.posKey,
            PayerHint: order.customer?.emailAddress,
            CardHolderNameHint: cardHolderName || undefined,
            PaymentType: PaymentType.IMMEDIATE,
            GuestCheckOut: true,
            FundingSources: ['All'],
            PaymentRequestId: paymentRequestId,
            RedirectUrl: `${this.options.redirectUrl}?orderCode=${order.code}`,
            CallbackUrl: `${this.options.callbackUrl}?orderCode=${order.code}`,
            Transactions: [transaction],
            Locale: locale,
            Currency: order.currencyCode as unknown as Currency,
            OrderNumber: order.code,
        };

        try {
            Logger.info(`Starting Barion payment for order ${order.code}`, loggerCtx);
            
            const response = await fetch(`${this.apiBaseUrl}/v2/Payment/Start`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-pos-key': this.options.posKey
                },
                body: JSON.stringify(request),
                signal: AbortSignal.timeout(START_TIMEOUT_MS),
            });

            const data = await response.json();

            if (isBarionError(data)) {
                const errorMsg = data.Errors.map(e => `${e.ErrorCode}: ${e.Description}`).join(', ');
                Logger.error(`Barion payment start failed: ${errorMsg}`, loggerCtx);
                return { success: false, error: errorMsg };
            }

            if (isPaymentStartResponse(data)) {
                Logger.info(`Barion payment created: ${data.PaymentId}, status: ${data.Status}`, loggerCtx);
                return {
                    success: true,
                    paymentId: data.PaymentId,
                    gatewayUrl: data.GatewayUrl,
                };
            }

            Logger.error('Unexpected response from Barion API', loggerCtx);
            return { success: false, error: 'Unexpected response from Barion API' };
        } catch (error) {
            const errorMsg = error instanceof Error ? error.message : 'Unknown error';
            Logger.error(`Barion API request failed: ${errorMsg}`, loggerCtx);
            return { success: false, error: errorMsg };
        }
    }

    /**
     * Get the state of a Barion payment, at most a few seconds old. The id may come straight from
     * a customer.
     */
    async getPaymentState(paymentId: unknown): Promise<BarionPaymentState | PaymentStateError> {
        // The id becomes part of the URL, so accept nothing but a GUID.
        if (typeof paymentId !== 'string' || !/^[0-9a-f]{32}$/i.test(paymentId.replace(/-/g, ''))) {
            return { success: false, notFound: true, error: 'Invalid Barion payment id' };
        }
        const recentState = this.recentStates.get(paymentId);
        if (recentState) {
            return recentState;
        }
        try {
            const response = await fetch(`${this.apiBaseUrl}/v4/payment/${paymentId}/paymentstate`, {
                headers: { 'x-pos-key': this.options.posKey },
                signal: AbortSignal.timeout(STATE_TIMEOUT_MS),
            });
            const data = await response.json();

            if (isPaymentStateResponse(data)) {
                Logger.info(`Barion payment ${paymentId} status: ${data.Status}`, loggerCtx);
                const state: BarionPaymentState = {
                    success: true,
                    paymentId: normalizePaymentId(data.PaymentId),
                    status: data.Status,
                    paymentRequestId: data.PaymentRequestId,
                    total: data.Total,
                    currency: data.Currency,
                };
                this.recentStates.set(paymentId, state);
                setTimeout(() => this.recentStates.delete(paymentId), STATE_QUERY_INTERVAL_MS).unref();
                return state;
            }
            const errors = isBarionError(data) ? data.Errors : [];
            const error =
                errors.map(e => `${e.ErrorCode}: ${e.Description}`).join(', ') || 'Unexpected response from Barion API';
            Logger.error(`Barion payment state fetch failed: ${error}`, loggerCtx);
            return { success: false, notFound: errors.some(e => e.ErrorCode === 'NotExistingPaymentId'), error };
        } catch (e) {
            const error = e instanceof Error ? e.message : 'Unknown error';
            Logger.error(`Barion API request failed: ${error}`, loggerCtx);
            return { success: false, notFound: false, error };
        }
    }

    /** Whether startPayment() started this payment for this order. */
    belongsToOrder(payment: BarionPaymentState, order: Order): boolean {
        return payment.paymentRequestId.startsWith(`${order.code}-`);
    }

    /** Whether the payment is for exactly the order's current total. */
    coversOrder(payment: BarionPaymentState, order: Order): boolean {
        return (
            payment.currency === order.currencyCode &&
            payment.total === toBarionAmount(order.totalWithTax, order.currencyCode)
        );
    }

    private mapLocale(languageCode: string): Locale {
        const localeMap: Record<string, Locale> = {
            hu: Locale.HUNGARIAN,
            en: Locale.ENGLISH,
            de: Locale.GERMAN,
            cs: Locale.CZECH,
            sk: Locale.SLOVAK,
            sl: Locale.SLOVENIAN,
            fr: Locale.FRENCH,
            es: Locale.SPANISH,
        };
        return localeMap[languageCode] || Locale.HUNGARIAN;
    }
}
