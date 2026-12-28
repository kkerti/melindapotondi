import { Args, Mutation, Resolver } from '@nestjs/graphql';
import {
    ActiveOrderService,
    Ctx,
    EntityHydrator,
    isGraphQlErrorResult,
    OrderService,
    RequestContext,
} from '@vendure/core';

import { BarionSyncResult, BarionSyncService } from '../services/barion-sync.service';
import { BarionService } from '../services/barion.service';

interface BarionPaymentResult {
    success: boolean;
    paymentId?: string;
    gatewayUrl?: string;
    errorMessage?: string;
}

@Resolver()
export class BarionShopResolver {
    constructor(
        private activeOrderService: ActiveOrderService,
        private orderService: OrderService,
        private entityHydrator: EntityHydrator,
        private barionService: BarionService,
        private barionSyncService: BarionSyncService,
    ) {}

    // No @Transaction() on these: it would stay open while waiting for Barion.
    @Mutation()
    async initiateBarionPayment(@Ctx() ctx: RequestContext): Promise<BarionPaymentResult> {
        const order = await this.activeOrderService.getActiveOrder(ctx, undefined);
        if (!order) {
            return { success: false, errorMessage: 'No active order found' };
        }
        await this.entityHydrator.hydrate(ctx, order, {
            relations: ['lines', 'lines.productVariant', 'customer', 'shippingLines'],
        });
        if (order.lines.length === 0) {
            return { success: false, errorMessage: 'Order has no items' };
        }
        if (order.state !== 'ArrangingPayment') {
            const result = await this.orderService.transitionToState(ctx, order.id, 'ArrangingPayment');
            if (isGraphQlErrorResult(result)) {
                return { success: false, errorMessage: result.transitionError };
            }
        }
        const { success, paymentId, gatewayUrl, error } = await this.barionService.startPayment(ctx, order);
        return { success, paymentId, gatewayUrl, errorMessage: error };
    }

    // The sync opens its own transaction, and commits before it releases its lock on the order.
    @Mutation()
    syncBarionPayment(
        @Ctx() ctx: RequestContext,
        @Args() args: { orderCode: string; paymentId: string },
    ): Promise<BarionSyncResult> {
        return this.barionSyncService.sync(ctx, args.orderCode, args.paymentId);
    }
}
