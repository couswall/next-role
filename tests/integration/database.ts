import {randomUUID} from 'node:crypto';
import {config} from 'dotenv';
import {Client} from 'pg';

export function testDatabaseUrl(): string {
    config({quiet: true});
    const value = process.env.TEST_DATABASE_URL?.trim();
    const url = value ? URL.parse(value) : null;
    if (
        !value ||
        !url ||
        !['postgres:', 'postgresql:'].includes(url.protocol) ||
        url.host !== '127.0.0.1:5434' ||
        url.pathname !== '/next_role_test' ||
        url.username !== 'next_role_test' ||
        !url.password ||
        url.search ||
        url.hash
    ) {
        throw new Error(
            'TEST_DATABASE_URL must target the next_role_test database and role at 127.0.0.1:5434 without URL options.'
        );
    }
    return value;
}

export const identitySql =
    'SELECT current_database() AS database, current_user AS role, session_user AS login';

export function assertTestIdentity(identity?: {
    database: string;
    role: string;
    login: string;
}): void {
    if (
        identity?.database !== 'next_role_test' ||
        identity.role !== 'next_role_test' ||
        identity.login !== 'next_role_test'
    ) {
        throw new Error(
            'PostgreSQL did not authenticate as the dedicated test database and role.'
        );
    }
}

export async function openTestDatabase(url = testDatabaseUrl()): Promise<Client> {
    // Only the validated environment URL can reach the driver.
    if (url !== testDatabaseUrl()) throw new Error('Unexpected test connection URL.');
    const client = new Client({connectionString: url, connectionTimeoutMillis: 5000});
    try {
        await client.connect();
        const {rows} = await client.query<{
            database: string;
            role: string;
            login: string;
        }>(identitySql);
        assertTestIdentity(rows[0]);
        return client;
    } catch (error) {
        await client.end();
        throw error;
    }
}

// Stable suffixes give fixed ordering within a fixture and isolate overlapping runs.
export function fixtureIds() {
    const prefix = randomUUID().slice(0, 24);
    return (n: number) => prefix + String(n).padStart(12, '0');
}
