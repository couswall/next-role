import type {Client} from 'pg';
import {afterAll, afterEach, beforeAll, beforeEach, describe, expect, it} from 'vitest';
import {fixtureIds, openTestDatabase} from './database';

let db: Client;
const id = fixtureIds();
const owner = id(1);
const otherOwner = id(2);
const company = id(3);
const secondCompany = id(4);
const otherCompany = id(5);
const application = id(6);
const contact = id(7);

const insertApplication = (applicationId: string, userId: string, companyId: string) =>
    db.query(
        'INSERT INTO "JobApplication" (id, "userId", "companyId", "jobTitle") VALUES ($1, $2, $3, $4) RETURNING "companyId", "userId"',
        [applicationId, userId, companyId, 'Database integration engineer']
    );

const addContact = (contactId: string, userId: string, companyId: string | null) =>
    db.query(
        'INSERT INTO "Contact" (id, "userId", "companyId", name) VALUES ($1, $2, $3, $4) RETURNING "companyId"',
        [contactId, userId, companyId, 'Test contact']
    );

const linkContact = (contactId: string, userId: string) =>
    db.query(
        'INSERT INTO "ApplicationContact" ("applicationId", "contactId", "userId") VALUES ($1, $2, $3)',
        [application, contactId, userId]
    );

const addInterview = (endsAt: string | null) =>
    db.query(
        `INSERT INTO "Interview" ("applicationId", title, type, "scheduledAt", "endsAt")
         VALUES ($1, 'Technical screen', 'TECHNICAL', '2026-11-20T12:00:00Z', $2)`,
        [application, endsAt]
    );

const addDocument = (size: number) =>
    db.query(
        `INSERT INTO "Document" ("applicationId", "fileName", "storageKey", "mimeType", size)
         VALUES ($1, 'test.pdf', $2, 'application/pdf', $3)`,
        [application, `integration-test/${application}/test.pdf`, size]
    );

const deleteApplication = () =>
    db.query('DELETE FROM "JobApplication" WHERE id = $1', [application]);

beforeAll(async () => {
    db = await openTestDatabase();
});

beforeEach(async () => {
    await db.query('BEGIN');
    await db.query(
        'INSERT INTO "User" (id, name, email) VALUES ($1, $2, $3), ($4, $5, $6)',
        [
            owner,
            'First owner',
            `${owner}@example.invalid`,
            otherOwner,
            'Second owner',
            `${otherOwner}@example.invalid`,
        ]
    );
    await db.query(
        'INSERT INTO "Company" (id, "userId", name) VALUES ($1,$2,$3), ($4,$2,$5), ($6,$7,$8)',
        [
            company,
            owner,
            'First company',
            secondCompany,
            'Second company',
            otherCompany,
            otherOwner,
            'Other owner company',
        ]
    );
    await insertApplication(application, owner, company);
});

afterEach(async () => {
    await db?.query('ROLLBACK');
});

afterAll(async () => {
    await db?.end();
});

describe('ownership and foreign keys', () => {
    it('creates multiple applications for one owned company', async () => {
        const result = await insertApplication(id(8), owner, company);
        expect(result.rows).toEqual([{companyId: company, userId: owner}]);
        const applications = await db.query(
            'SELECT id FROM "JobApplication" WHERE "companyId" = $1 ORDER BY id',
            [company]
        );
        expect(applications.rows).toEqual([{id: application}, {id: id(8)}]);
    });

    it('rejects an application referencing another owner company', async () => {
        await expect(insertApplication(id(8), owner, otherCompany)).rejects.toMatchObject(
            {
                code: '23503',
                constraint: 'JobApplication_companyId_userId_fkey',
            }
        );
    });

    it('rejects a contact referencing another owner company', async () => {
        await expect(addContact(contact, owner, otherCompany)).rejects.toMatchObject({
            code: '23503',
            constraint: 'Contact_companyId_userId_fkey',
        });
    });

    it.each([
        ['application owner', owner, 'ApplicationContact_contactId_userId_fkey'],
        ['contact owner', otherOwner, 'ApplicationContact_applicationId_userId_fkey'],
    ])(
        'rejects a cross-owner link submitted as the %s',
        async (_side, userId, constraint) => {
            await addContact(contact, otherOwner, otherCompany);
            await expect(linkContact(contact, userId)).rejects.toMatchObject({
                code: '23503',
                constraint,
            });
        }
    );

    it('accepts a same-owner cross-company link', async () => {
        await addContact(contact, owner, secondCompany);
        expect((await linkContact(contact, owner)).rowCount).toBe(1);
    });

    it('rejects a duplicate application-contact link', async () => {
        await addContact(contact, owner, company);
        await linkContact(contact, owner);
        await expect(linkContact(contact, owner)).rejects.toMatchObject({
            code: '23505',
            constraint: 'ApplicationContact_pkey',
        });
    });

    it('accepts a contact without a company', async () => {
        expect((await addContact(contact, owner, null)).rows).toEqual([
            {companyId: null},
        ]);
        expect((await linkContact(contact, owner)).rowCount).toBe(1);
    });

    it('rejects duplicate user email addresses', async () => {
        await expect(
            db.query('INSERT INTO "User" (name, email) VALUES ($1, $2)', [
                'Duplicate',
                `${owner}@example.invalid`,
            ])
        ).rejects.toMatchObject({code: '23505', constraint: 'User_email_key'});
    });
});

describe('referential actions', () => {
    it('cascades interviews, notes, activities and join rows on application deletion', async () => {
        await addInterview(null);
        await db.query('INSERT INTO "Note" ("applicationId", content) VALUES ($1, $2)', [
            application,
            'Interview preparation',
        ]);
        await db.query(
            'INSERT INTO "Activity" ("applicationId", type, description) VALUES ($1, $2, $3)',
            [application, 'APPLICATION_CREATED', 'Application recorded']
        );
        await addContact(contact, owner, company);
        await linkContact(contact, owner);
        expect((await deleteApplication()).rowCount).toBe(1);
        for (const table of ['Interview', 'Note', 'Activity', 'ApplicationContact']) {
            expect(
                (
                    await db.query(
                        `SELECT 1 FROM "${table}" WHERE "applicationId" = $1`,
                        [application]
                    )
                ).rowCount
            ).toBe(0);
        }
        expect(
            (await db.query('SELECT 1 FROM "Contact" WHERE id = $1', [contact])).rowCount
        ).toBe(1);
    });

    it('restricts application deletion when a document exists', async () => {
        await addDocument(0);
        await expect(deleteApplication()).rejects.toMatchObject({
            code: '23503',
            constraint: 'Document_applicationId_fkey',
        });
    });

    it('restricts deletion of a company with applications', async () => {
        await expect(
            db.query('DELETE FROM "Company" WHERE id = $1', [company])
        ).rejects.toMatchObject({
            code: '23503',
            constraint: 'JobApplication_companyId_userId_fkey',
        });
    });

    it('removes a deleted contact link and preserves the application', async () => {
        await addContact(contact, owner, company);
        await linkContact(contact, owner);
        expect(
            (await db.query('DELETE FROM "Contact" WHERE id = $1', [contact])).rowCount
        ).toBe(1);
        expect(
            (
                await db.query(
                    'SELECT 1 FROM "ApplicationContact" WHERE "contactId" = $1',
                    [contact]
                )
            ).rowCount
        ).toBe(0);
        expect(
            (
                await db.query('SELECT 1 FROM "JobApplication" WHERE id = $1', [
                    application,
                ])
            ).rowCount
        ).toBe(1);
    });
});

const salarySql = `UPDATE "JobApplication"
    SET "salaryMin"=$1, "salaryMax"=$2, currency=$3, "salaryPeriod"=$4 WHERE id=$5`;

describe('SQL check constraints', () => {
    it.each([
        ['negative minimum', '-1', null],
        ['negative maximum', null, '-1'],
        ['NaN minimum', 'NaN', null],
        ['NaN maximum', null, 'NaN'],
        ['inverted bounds', '100', '99'],
    ])('rejects %s', async (_case, min, max) => {
        await expect(
            db.query(salarySql, [min, max, 'USD', 'YEARLY', application])
        ).rejects.toMatchObject({
            code: '23514',
            constraint: 'job_application_salary_bounds_check',
        });
    });

    it.each(['Infinity', '-Infinity'])(
        'rejects %s at the numeric column',
        async (value) => {
            await expect(
                db.query(salarySql, [value, null, 'USD', 'YEARLY', application])
            ).rejects.toMatchObject({code: '22003'});
        }
    );

    it.each([
        ['missing currency', '1', null, 'HOURLY'],
        ['invalid currency shape', '1', 'usd', 'HOURLY'],
        ['missing period', '1', 'USD', null],
        ['currency without salary', null, 'USD', null],
        ['period without salary', null, null, 'HOURLY'],
    ])('rejects %s', async (_case, min, currency, period) => {
        await expect(
            db.query(salarySql, [min, null, currency, period, application])
        ).rejects.toMatchObject({
            code: '23514',
            constraint: 'job_application_salary_currency_check',
        });
    });

    it.each(['2026-11-20T11:59:59Z', '2026-11-20T12:00:00Z'])(
        'rejects interview end %s at or before the start',
        async (end) => {
            await expect(addInterview(end)).rejects.toMatchObject({
                code: '23514',
                constraint: 'interview_time_range_check',
            });
        }
    );

    it('rejects negative document sizes', async () => {
        await expect(addDocument(-1)).rejects.toMatchObject({
            code: '23514',
            constraint: 'document_size_check',
        });
    });

    it('accepts salary-free, one-sided, and equal zero salary bounds', async () => {
        for (const [min, max, currency, period] of [
            [null, null, null, null],
            [null, '0', 'USD', 'HOURLY'],
            ['0', '0', 'USD', 'HOURLY'],
        ]) {
            expect(
                (await db.query(salarySql, [min, max, currency, period, application]))
                    .rowCount
            ).toBe(1);
        }
    });

    it('accepts optional and positive interview time ranges and a zero-byte document', async () => {
        expect((await addInterview(null)).rowCount).toBe(1);
        expect((await addInterview('2026-11-20T12:00:01Z')).rowCount).toBe(1);
        expect((await addDocument(0)).rowCount).toBe(1);
    });

    it('rolls back fixture writes as a transaction', async () => {
        await db.query('ROLLBACK');
        expect(
            (await db.query('SELECT 1 FROM "User" WHERE id = $1', [owner])).rowCount
        ).toBe(0);
    });
});
