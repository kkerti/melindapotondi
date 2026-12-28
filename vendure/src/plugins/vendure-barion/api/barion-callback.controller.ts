import { Body, Controller, Post, Query, Req, Res } from '@nestjs/common';
import { Logger, RequestContextService } from '@vendure/core';
import { Request, Response } from 'express';

import { loggerCtx } from '../constants';
import { BarionSyncService } from '../services/barion-sync.service';
import { STATE_QUERY_INTERVAL_MS } from '../services/barion.service';

/**
 * Receives Barion's server-to-server callback, sent whenever the state of a payment changes.
 * The callback only says "look at this payment", so it needs no authentication: the state itself
 * is always fetched from Barion.
 */
@Controller('payments/barion')
export class BarionCallbackController {
    constructor(
        private barionSyncService: BarionSyncService,
        private requestContextService: RequestContextService,
    ) {}

    @Post('callback')
    async handleCallback(
        @Query('orderCode') orderCode: string | undefined,
        @Body() body: { PaymentId?: string } | undefined,
        @Req() req: Request,
        @Res() res: Response,
    ): Promise<void> {
        // Barion requires a 200 response within 15 seconds, so respond first.
        res.status(200).send('OK');

        const paymentId = body?.PaymentId;
        if (!orderCode || !paymentId) {
            Logger.warn('Barion callback received without an orderCode or PaymentId', loggerCtx);
            return;
        }
        try {
            // The EmailPlugin needs the request object to send the order confirmation.
            const ctx = await this.requestContextService.create({ apiType: 'admin', req });
            let { status } = await this.barionSyncService.sync(ctx, orderCode, paymentId);
            if (status === 'PENDING') {
                // The return page may have asked just before the payment completed, and Barion
                // limits how often we can ask. There may be no other callback, so ask again.
                await new Promise(resolve => setTimeout(resolve, STATE_QUERY_INTERVAL_MS));
                ({ status } = await this.barionSyncService.sync(ctx, orderCode, paymentId));
            }
            Logger.info(`Barion callback for order ${orderCode}, payment ${paymentId}: ${status}`, loggerCtx);
        } catch (e) {
            Logger.error(`Error processing Barion callback: ${String(e)}`, loggerCtx);
        }
    }
}
