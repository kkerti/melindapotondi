import { Body, Controller, Post, Query, Req, Res } from '@nestjs/common';
import { Logger, RequestContextService } from '@vendure/core';
import { Request, Response } from 'express';

import { loggerCtx } from '../constants';
import { BarionSyncService } from '../services/barion-sync.service';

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
        @Query('orderCode') orderCode: unknown,
        @Body() body: { PaymentId?: unknown } | undefined,
        @Req() req: Request,
        @Res() res: Response,
    ): Promise<void> {
        const paymentId = body?.PaymentId;
        if (typeof orderCode !== 'string' || typeof paymentId !== 'string') {
            Logger.warn('Barion callback received without an orderCode or PaymentId', loggerCtx);
            res.status(400).send('orderCode and PaymentId are required');
            return;
        }
        try {
            // The EmailPlugin needs the request object to send the order confirmation.
            const ctx = await this.requestContextService.create({ apiType: 'admin', req });
            const { status } = await this.barionSyncService.sync(ctx, orderCode, paymentId);
            Logger.info(`Barion callback for order ${orderCode}, payment ${paymentId}: ${status}`, loggerCtx);
            // Barion repeats the callback until it gets a 200, so only send that for a final result.
            res.status(status === 'PENDING' ? 503 : 200).send(status);
        } catch (e) {
            Logger.error(`Error processing Barion callback: ${String(e)}`, loggerCtx);
            res.status(500).send('ERROR');
        }
    }
}
