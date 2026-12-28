import { PluginCommonModule, Type, VendurePlugin } from '@vendure/core';

import { VENDURE_BARION_PLUGIN_OPTIONS } from './constants';
import { PluginInitOptions } from './types';
import { BarionService } from './services/barion.service';
import { BarionSyncService } from './services/barion-sync.service';
import { BarionShopResolver } from './api/barion-shop.resolver';
import { shopApiExtensions } from './api/api-extensions';
import { barionPaymentHandler } from './barion.handler';
import { BarionCallbackController } from './api/barion-callback.controller';

@VendurePlugin({
    imports: [PluginCommonModule],
    providers: [{ provide: VENDURE_BARION_PLUGIN_OPTIONS, useFactory: () => VendureBarionPlugin.options }, BarionService, BarionSyncService],
    configuration: config => {
        // Register the Barion payment handler
        config.paymentOptions.paymentMethodHandlers.push(barionPaymentHandler);
        // Succeeded payments which were refused for the order. They have to be refunded by hand,
        // and Barion reports them as succeeded even after that, so they must never be accepted.
        config.customFields.Order = (config.customFields.Order ?? []).concat({
            name: 'barionRefusedPaymentIds',
            type: 'string',
            list: true,
            nullable: true,
            internal: true,
        });
        return config;
    },
    controllers: [BarionCallbackController],
    compatibility: '^3.0.0',
    shopApiExtensions: {
        schema: shopApiExtensions,
        resolvers: [BarionShopResolver],
    },
})
export class VendureBarionPlugin {
    static options: PluginInitOptions;

    static init(options: PluginInitOptions): Type<VendureBarionPlugin> {
        this.options = options;
        return VendureBarionPlugin;
    }
}
