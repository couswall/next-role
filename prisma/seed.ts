import {config} from 'dotenv';
import {getPrisma} from '../src/server/db/prisma';
import {assertLocalDevelopmentTarget} from './local-development-target';

config({quiet: true});

// Reserved fixture IDs. Keep them stable so reruns insert only missing rows.
const fixtureId = (suffix: number) =>
    `0de00000-0000-4000-8000-${String(suffix).padStart(12, '0')}`;
const users = [
    {id: fixtureId(1), name: 'Mara Vega (Demo)', email: 'mara@next-role.example.invalid'},
    {
        id: fixtureId(2),
        name: 'Theo Flores (Demo)',
        email: 'theo@next-role.example.invalid',
    },
];
const [mara, theo] = users;
const signal = fixtureId(11);
const canopy = fixtureId(12);
const tide = fixtureId(13);
const platform = fixtureId(21);
const frontend = fixtureId(22);
const archived = fixtureId(23);
const data = fixtureId(24);
const recruiter = fixtureId(31);
const referral = fixtureId(32);
const hiringManager = fixtureId(33);
const date = (day: number, hour = 16) => new Date(Date.UTC(2026, 10, day, hour));

async function seed() {
    assertLocalDevelopmentTarget();
    const prisma = getPrisma();
    try {
        await prisma.$transaction(async (tx) => {
            const [target] = await tx.$queryRaw<{database: string; role: string}[]>`
                SELECT current_database() AS database, current_user AS role
            `;
            if (target?.database !== 'next_role_dev' || target.role !== 'next_role_dev') {
                throw new Error(
                    'The connection did not resolve to the local development role and database.'
                );
            }

            await tx.user.createMany({data: users, skipDuplicates: true});
            const owners = await tx.user.findMany({
                where: {id: {in: users.map(({id}) => id)}},
                select: {id: true, email: true},
            });
            if (
                !users.every((user) =>
                    owners.some(({id, email}) => id === user.id && email === user.email)
                )
            ) {
                throw new Error('A reserved seed user ID or email is already in use.');
            }

            await tx.company.createMany({
                skipDuplicates: true,
                data: [
                    {
                        id: signal,
                        userId: mara.id,
                        name: 'Fictional Signal Loom',
                        website: 'https://signal-loom.example.invalid',
                    },
                    {id: canopy, userId: mara.id, name: 'Fictional Canopy Circuit'},
                    {id: tide, userId: theo.id, name: 'Fictional Tidal Lantern'},
                ],
            });

            await tx.jobApplication.createMany({
                skipDuplicates: true,
                data: [
                    {
                        id: platform,
                        userId: mara.id,
                        companyId: signal,
                        jobTitle: 'Platform Engineer',
                        status: 'TECHNICAL_INTERVIEW',
                        appliedAt: date(4),
                        updatedAt: date(18),
                        workArrangement: 'REMOTE',
                        employmentType: 'FULL_TIME',
                        salaryMin: '125000',
                        salaryMax: '145000',
                        currency: 'USD',
                        salaryPeriod: 'YEARLY',
                    },
                    {
                        id: frontend,
                        userId: mara.id,
                        companyId: canopy,
                        jobTitle: 'Frontend Engineer',
                        status: 'WISHLIST',
                        updatedAt: date(14),
                    },
                    {
                        id: archived,
                        userId: mara.id,
                        companyId: signal,
                        jobTitle: 'Web Infrastructure Engineer',
                        status: 'WITHDRAWN',
                        appliedAt: date(2),
                        archivedAt: date(11),
                        updatedAt: date(11),
                    },
                    {
                        id: data,
                        userId: theo.id,
                        companyId: tide,
                        jobTitle: 'Data Reliability Engineer',
                        status: 'OFFER',
                        appliedAt: date(3),
                        updatedAt: date(20),
                        salaryMin: '65.50',
                        currency: 'USD',
                        salaryPeriod: 'HOURLY',
                    },
                ],
            });

            await tx.contact.createMany({
                skipDuplicates: true,
                data: [
                    {
                        id: recruiter,
                        userId: mara.id,
                        companyId: signal,
                        name: 'Riley Sol (Demo)',
                        position: 'Recruiter',
                        email: 'riley@signal-loom.example.invalid',
                    },
                    {
                        id: referral,
                        userId: mara.id,
                        name: 'Avery Vale (Demo)',
                        notes: 'Independent referral contact.',
                    },
                    {
                        id: hiringManager,
                        userId: theo.id,
                        companyId: tide,
                        name: 'Jordan Flint (Demo)',
                        position: 'Hiring Manager',
                    },
                ],
            });

            await tx.interview.createMany({
                skipDuplicates: true,
                data: [
                    {
                        id: fixtureId(41),
                        applicationId: platform,
                        title: 'Recruiter introduction',
                        type: 'HR_SCREENING',
                        scheduledAt: date(8),
                        endsAt: date(8, 17),
                        outcome: 'PASSED',
                    },
                    {
                        id: fixtureId(42),
                        applicationId: platform,
                        title: 'Platform design exercise',
                        type: 'SYSTEM_DESIGN',
                        scheduledAt: date(19),
                    },
                    {
                        id: fixtureId(43),
                        applicationId: data,
                        title: 'Reliability team final',
                        type: 'FINAL',
                        scheduledAt: date(18),
                        outcome: 'PASSED',
                    },
                    {
                        id: fixtureId(44),
                        applicationId: archived,
                        title: 'Infrastructure screen',
                        type: 'TECHNICAL',
                        scheduledAt: date(10),
                        outcome: 'CANCELLED',
                    },
                ],
            });

            await tx.note.createMany({
                skipDuplicates: true,
                data: [
                    {
                        id: fixtureId(51),
                        applicationId: platform,
                        content:
                            'Prepare a concrete example of handling a failed deployment.',
                    },
                    {
                        id: fixtureId(52),
                        applicationId: data,
                        content:
                            'Ask about on-call rotation and incident review practices.',
                    },
                ],
            });

            await tx.activity.createMany({
                skipDuplicates: true,
                data: [
                    {
                        id: fixtureId(61),
                        applicationId: platform,
                        type: 'APPLICATION_CREATED',
                        description: 'Application sent through the company careers page.',
                        createdAt: date(4),
                    },
                    {
                        id: fixtureId(62),
                        applicationId: platform,
                        type: 'INTERVIEW_SCHEDULED',
                        description:
                            'Design interview scheduled after the recruiter screen.',
                        createdAt: date(9),
                    },
                    {
                        id: fixtureId(63),
                        applicationId: archived,
                        type: 'STATUS_CHANGED',
                        description: 'Withdrew after a change in availability.',
                        metadata: {from: 'APPLIED', to: 'WITHDRAWN'},
                        createdAt: date(11),
                    },
                    {
                        id: fixtureId(64),
                        applicationId: data,
                        type: 'STATUS_CHANGED',
                        description: 'Received the written offer.',
                        metadata: {from: 'FINAL_INTERVIEW', to: 'OFFER'},
                        createdAt: date(20),
                    },
                ],
            });

            await tx.document.createMany({
                skipDuplicates: true,
                data: [
                    {
                        id: fixtureId(71),
                        applicationId: platform,
                        fileName: 'platform-resume-demo.pdf',
                        storageKey: 'fictional-seed/no-object/platform-resume-demo.pdf',
                        mimeType: 'application/pdf',
                        size: BigInt(48_000),
                    },
                    {
                        id: fixtureId(72),
                        applicationId: data,
                        fileName: 'data-offer-demo.pdf',
                        storageKey: 'fictional-seed/no-object/data-offer-demo.pdf',
                        mimeType: 'application/pdf',
                        size: BigInt(21_000),
                    },
                ],
            });

            await tx.applicationContact.createMany({
                skipDuplicates: true,
                data: [
                    {applicationId: platform, contactId: recruiter, userId: mara.id},
                    {applicationId: platform, contactId: referral, userId: mara.id},
                    {applicationId: frontend, contactId: referral, userId: mara.id},
                    {applicationId: data, contactId: hiringManager, userId: theo.id},
                ],
            });
        });
        console.log('Development seed complete.');
        for (const {id, name} of users) console.log(`${name} — ${id}`);
    } finally {
        await prisma.$disconnect();
    }
}

void seed().catch(() => {
    console.error(
        'Seed failed. Use a migrated local next_role_dev database on 127.0.0.1:5432 or :5433 with the matching development role. Production, testing, and other targets are refused.'
    );
    process.exitCode = 1;
});
