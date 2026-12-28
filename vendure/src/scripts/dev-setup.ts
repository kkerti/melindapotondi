import { bootstrapWorker, runMigrations } from '@vendure/core';
import fs from 'fs/promises';
import path from 'path';

import { seed } from '../data/seed';
import { config } from '../vendure-config';
import { resetDatabase } from './reset-database';

/** Drops the dev database, creates the schema from the migrations and seeds the demo shop. */
async function devSetup() {
    await resetDatabase();
    // The uploaded files belong to the database that was just dropped.
    await fs.rm(path.join(__dirname, '../../static/assets'), { recursive: true, force: true });

    await runMigrations(config);
    // runMigrations() reports a failure through the exit code instead of throwing.
    if (process.exitCode) {
        throw new Error('Migrations failed, see the output above.');
    }

    // A worker rather than a server, so that no port is needed.
    const { app } = await bootstrapWorker(config);
    await seed(app);
    await app.close();
}

devSetup()
    .then(() => {
        console.log('Dev setup complete. Start the server with `npm run dev`.');
        process.exit(0);
    })
    .catch(err => {
        console.error(err);
        process.exit(1);
    });
