import 'dotenv/config';
import { DataSource } from 'typeorm';

/**
 * Drops and recreates the development database. Connects to the `postgres` maintenance
 * database, because Postgres cannot drop the database you are connected to.
 */
export async function resetDatabase(): Promise<void> {
    if (process.env.APP_ENV !== 'dev') {
        throw new Error('Refusing to drop the database: APP_ENV is not "dev".');
    }
    if (!['localhost', '127.0.0.1'].includes(process.env.DB_HOST)) {
        throw new Error('Refusing to drop the database: DB_HOST is not this machine.');
    }
    const maintenanceDb = await new DataSource({
        type: 'postgres',
        host: process.env.DB_HOST,
        port: +process.env.DB_PORT,
        username: process.env.DB_USERNAME,
        password: process.env.DB_PASSWORD,
        database: 'postgres',
    }).initialize();
    try {
        // FORCE terminates any open connections first.
        await maintenanceDb.query(`DROP DATABASE IF EXISTS "${process.env.DB_NAME}" WITH (FORCE)`);
        await maintenanceDb.query(`CREATE DATABASE "${process.env.DB_NAME}"`);
    } finally {
        await maintenanceDb.destroy();
    }
    console.log(`Database "${process.env.DB_NAME}" was reset.`);
}

if (require.main === module) {
    resetDatabase().catch(err => {
        console.error(err);
        process.exit(1);
    });
}
