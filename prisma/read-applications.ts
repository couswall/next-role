import {config} from 'dotenv';
import {listActiveApplications} from '../src/server/applications/list-active-applications';
import {getPrisma} from '../src/server/db/prisma';
import {assertLocalDevelopmentTarget} from './local-development-target';

config({quiet: true});

async function main() {
    assertLocalDevelopmentTarget();
    const [userId, ...extra] = process.argv.slice(2);
    if (!userId || extra.length > 0) {
        throw new Error('Usage: pnpm db:example <user-uuid>');
    }

    const prisma = getPrisma();
    try {
        const applications = await listActiveApplications(userId);
        console.log(JSON.stringify(applications, null, 2));
    } finally {
        await prisma.$disconnect();
    }
}

void main().catch(() => {
    console.error(
        'Read failed. Use pnpm db:example <user-uuid> with a running local development database and valid DATABASE_URL.'
    );
    process.exitCode = 1;
});
