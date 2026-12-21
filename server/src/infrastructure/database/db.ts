import mariadb, {
    type Pool,
    type PoolConnection
} from "mariadb";

import { databaseConfig } from "./db.config.js";

export class Database {
    private pool: Pool;

    constructor() {
        this.pool = mariadb.createPool(databaseConfig);
    }

   
    async withConnection<T>(
        callback: (connection: PoolConnection) => Promise<T>
    ): Promise<T>;

    async withConnection<T = unknown>(
        sql: string,
        values?: unknown[]
    ): Promise<T>;

    async withConnection<T = unknown>(
        input: string | ((connection: PoolConnection) => Promise<T>),
        values: unknown[] = []
    ): Promise<T> {
        const connection = await this.pool.getConnection();

        try {
            if (typeof input === "function") {
                return await input(connection);
            }

            return await connection.query(input, values) as T;
        } finally {
            connection.release();
        }
    }


    async query<T = unknown>(
        sql: string,
        values: unknown[] = [],
    ): Promise<T> {
        return await this.pool.query(sql, values) as T;
    }

    async close(): Promise<void> {
        await this.pool.end();
    }
}