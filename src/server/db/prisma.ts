import 'server-only';

import {PrismaPg} from '@prisma/adapter-pg';
import {PrismaClient} from '../../generated/prisma/client';

const developmentGlobal = globalThis as typeof globalThis & {
    nextRolePrisma?: PrismaClient;
};

let prisma: PrismaClient | undefined;

export function getPrisma(): PrismaClient {
    const development = process.env.NODE_ENV === 'development';
    const existing = development ? developmentGlobal.nextRolePrisma : prisma;
    if (existing) return existing;

    const connectionString = process.env.DATABASE_URL?.trim();
    const url = connectionString ? URL.parse(connectionString) : null;
    if (
        !connectionString ||
        !url?.hostname ||
        !['postgres:', 'postgresql:'].includes(url.protocol)
    ) {
        throw new Error('Set DATABASE_URL to a valid PostgreSQL connection URL.');
    }

    const client = new PrismaClient({
        adapter: new PrismaPg({connectionString, connectionTimeoutMillis: 5000}),
    });
    if (development) developmentGlobal.nextRolePrisma = client;
    else prisma = client;
    return client;
}
