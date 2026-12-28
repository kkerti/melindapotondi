import { AssetServerPlugin } from '@vendure/asset-server-plugin';
import { DefaultLogger, LogLevel, VendureConfig } from '@vendure/core';
import { createTestEnvironment, SqljsInitializer, testConfig } from '@vendure/testing';
import fs from 'fs/promises';
import os from 'os';
import path from 'path';

import { seed } from '../data/seed';
import { VendureBarionPlugin } from '../plugins/vendure-barion/vendure-barion.plugin';
import { config } from '../vendure-config';

const PORT = 3050;
const STOREFRONT_URL = 'http://localhost:5175';
const DATA_DIR = path.join(os.tmpdir(), 'melindapotondi-e2e');

/**
 * Runs the real shop on a fresh SQLite database, for the storefront's Playwright tests. It is
 * independent of the Postgres dev database and its uploaded files. The port only opens once the
 * shop is seeded, so a test runner can simply wait for it.
 */
async function startE2eServer() {
    await fs.rm(DATA_DIR, { recursive: true, force: true });

    // These plugins keep their options in a static property, so this replaces what vendure-config
    // has set, and everything else about the plugins stays the same.
    AssetServerPlugin.init({ route: 'assets', assetUploadDir: path.join(DATA_DIR, 'assets') });
    VendureBarionPlugin.init({
        ...VendureBarionPlugin.options,
        sandbox: true,
        redirectUrl: `${STOREFRONT_URL}/checkout/barion-return`,
        callbackUrl: `http://localhost:${PORT}/payments/barion/callback`,
    });

    const e2eConfig: Required<VendureConfig> = {
        ...config,
        // Any free port while seeding.
        apiOptions: { ...config.apiOptions, port: 0 },
        // The initializer below changes this object: where the file is and when to write it.
        dbConnectionOptions: { ...testConfig.dbConnectionOptions },
        logger: new DefaultLogger({ level: LogLevel.Warn }),
    } as Required<VendureConfig>;
    const { server } = createTestEnvironment(e2eConfig);

    const initializer = new SqljsInitializer(DATA_DIR);
    await initializer.init('shop', e2eConfig.dbConnectionOptions as any);
    await initializer.populate(async () => {
        await server.bootstrap();
        await seed(server.app);
        await server.destroy();
    });

    e2eConfig.apiOptions.port = PORT;
    await server.bootstrap();
    console.log(`E2E server ready: http://localhost:${PORT}/shop-api`);
}

startE2eServer().catch(err => {
    console.error(err);
    process.exit(1);
});
