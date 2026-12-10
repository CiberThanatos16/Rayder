
import { createClient } from "@libsql/client";
import type { InValue } from "@libsql/client";

if (!process.env.TURSO_DATABASE_URL) {
    throw new Error("Falta TURSO_DATABASE_URL");
}

if (!process.env.TURSO_AUTH_TOKEN) {
    throw new Error("Falta TURSO_AUTH_TOKEN");
}

const client = createClient({
    url: process.env.TURSO_DATABASE_URL,
    authToken: process.env.TURSO_AUTH_TOKEN,
});

export async function run(
    sql: string,
    params: InValue[] = []
) {
    const result = await client.execute({
        sql,
        args: params,
    });

    return {
        lastID: Number(result.lastInsertRowid ?? 0),
        changes: result.rowsAffected,
    };
}

export async function get<T>(
    sql: string,
    params: InValue[] = []
): Promise<T | undefined> {
    const result = await client.execute({
        sql,
        args: params,
    });

    return result.rows[0] as T | undefined;
}

export async function all<T>(
    sql: string,
    params: InValue[] = []
): Promise<T[]> {
    const result = await client.execute({
        sql,
        args: params,
    });

    return result.rows as unknown as T[];
}

export async function closeDatabase() {
    client.close();
}

export default client;
