import { createClient, type InValue } from "@libsql/client";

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
    params: unknown[] = []
) {
    const result = await client.execute({
        sql,
        args: params as InValue[],
    });

    return {
        lastID: Number(result.lastInsertRowid ?? 0),
        changes: result.rowsAffected,
    };
}

export async function get<T>(
    sql: string,
    params: unknown[] = []
): Promise<T | undefined> {
    const result = await client.execute({
        sql,
        args: params as InValue[],
    });

    return result.rows[0] as T | undefined;
}

export async function all<T>(
    sql: string,
    params: unknown[] = []
): Promise<T[]> {
    const result = await client.execute({
        sql,
        args: params as InValue[],
    });

    return result.rows as unknown as T[];
}

export async function closeDatabase() {
    client.close();
}

export default client;