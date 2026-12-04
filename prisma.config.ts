import {config} from 'dotenv';
import {defineConfig} from 'prisma/config';

config({quiet: true});

export default defineConfig({
    schema: 'prisma/schema.prisma',
    migrations: {
        path: 'prisma/migrations',
        seed: 'tsx --conditions=react-server prisma/seed.ts',
    },
    datasource: {
        url: process.env.DIRECT_URL?.trim() || process.env.DATABASE_URL?.trim(),
    },
});
