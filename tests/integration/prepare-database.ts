import {spawnSync} from 'node:child_process';
import {createRequire} from 'node:module';
import {dirname, join} from 'node:path';
import {openTestDatabase, testDatabaseUrl} from './database';

async function main() {
    const url = testDatabaseUrl();
    const client = await openTestDatabase(url);
    await client.end();

    const require = createRequire(import.meta.url);
    const cli = join(
        dirname(require.resolve('prisma/package.json')),
        'build',
        'index.js'
    );
    for (const action of ['deploy', 'status']) {
        const result = spawnSync(process.execPath, [cli, 'migrate', action], {
            env: {...process.env, DATABASE_URL: url, DIRECT_URL: url},
            stdio: 'inherit',
        });
        if (result.error) throw result.error;
        if (result.status !== 0) throw new Error(`Prisma migrate ${action} failed.`);
    }
}

void main().catch((error: unknown) => {
    console.error(
        error instanceof Error ? error.message : 'Test database preparation failed.'
    );
    process.exitCode = 1;
});
