import 'server-only';

import {Prisma} from '../../generated/prisma/client';
import {getPrisma} from '../db/prisma';

const applicationSelect = {
    id: true,
    jobTitle: true,
    status: true,
    company: {select: {id: true, name: true}},
    interviews: {
        orderBy: [{scheduledAt: 'asc'}, {id: 'asc'}],
        select: {id: true, title: true, type: true, scheduledAt: true, outcome: true},
    },
} satisfies Prisma.JobApplicationSelect;

export type ActiveApplication = Prisma.JobApplicationGetPayload<{
    select: typeof applicationSelect;
}>;

// The caller must supply the owner. Future authenticated entry points must derive it from the session.
export async function listActiveApplications(
    userId: string
): Promise<ActiveApplication[]> {
    if (!/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i.test(userId)) {
        throw new Error('Supply a valid user UUID.');
    }

    try {
        return await getPrisma().jobApplication.findMany({
            where: {userId, archivedAt: null},
            orderBy: [{updatedAt: 'desc'}, {id: 'asc'}],
            take: 10,
            select: applicationSelect,
        });
    } catch (error) {
        const code =
            error instanceof Prisma.PrismaClientInitializationError
                ? error.errorCode
                : error instanceof Prisma.PrismaClientKnownRequestError
                  ? error.code
                  : undefined;
        if (code && ['P1000', 'P1001', 'P1002', 'P1017', 'P2024'].includes(code)) {
            throw new Error(
                'Could not connect to PostgreSQL. Check that the database is running and DATABASE_URL is correct.'
            );
        }
        throw error;
    }
}
