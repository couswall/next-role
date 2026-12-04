# Next Role

A focused workspace for managing job applications, recruitment pipelines, interviews,
and recruiter contacts.

**Status:** Milestone 2 implementation and technical validation are complete.
Final mentor review and approval are pending. See the
[Milestone 2 record](docs/milestones/milestone-2.md) for verification and the
[Milestone 1 record](docs/milestones/milestone-1.md) for the project foundation.

## Development

Use Node.js 22.18+ on the 22.x line, or Node.js 24.x, and pnpm 10.20.0.
With pnpm available on your PATH:

```sh
pnpm install
pnpm dev
```

Visit <http://localhost:3000>. The homepage runs without PostgreSQL. On PowerShell,
use `pnpm.cmd` if execution policy blocks
the `.ps1` launcher. See the milestone record for pnpm installation alternatives.

```sh
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test:run
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

Run `pnpm format` to apply formatting. Playwright starts and stops its own production
server on port 3100; run `pnpm build` before E2E tests. Normal production preview uses
`pnpm start` on port 3000 after a successful build.

Architecture, dependency purposes, learning exercises, environment placeholders,
and the acceptance checklist are in [Milestone 1](docs/milestones/milestone-1.md).

## Local PostgreSQL

Start Docker Desktop or Docker Engine with the Compose v2 plugin. Copy `.env.example`
to `.env` at the repository root, set distinct local passwords, and replace the
password placeholders in the two connection URLs. Keep `.env` private.
If Docker cannot bind development port `5432`, set `POSTGRES_PORT` to an available
port and change `DATABASE_URL` to match.

```sh
pnpm db:start      # Development on 127.0.0.1:5432
pnpm db:test:start # Optional test database on 127.0.0.1:5434
docker compose --profile test ps -a
```

Use `pnpm db:logs` or `pnpm db:test:logs` to inspect logs, and `pnpm db:stop` or
`pnpm db:test:stop` to stop services while preserving their data. See the
[Milestone 2 record](docs/milestones/milestone-2.md) for connection, persistence,
isolation, and reset instructions.

### Prisma and migrations

After configuring `.env`, run these commands from the repository root:

```sh
pnpm install
pnpm db:start
pnpm db:migrate:deploy
pnpm db:migrate:status
```

`pnpm install` generates Prisma Client. If lifecycle scripts are disabled, run
`pnpm db:generate` explicitly. The production build also generates the client.
For a schema change, use `pnpm db:migrate:dev --name <name>` against the local
development database and version the generated SQL. For handwritten SQL, add
`--create-only`, review and edit the file, then run `pnpm db:migrate:dev` to apply
it. `pnpm db:studio` opens the browser database editor.

### Development fixtures and read-only example

With the development database started and migrated:

```sh
pnpm db:seed
pnpm db:example 0de00000-0000-4000-8000-000000000001
pnpm db:studio
```

The seed prints the fictional user IDs. In Studio, open `User` and look for the
demo users with `@next-role.example.invalid` addresses. Reruns insert missing
fixtures without overwriting existing rows. The seed accepts only the configured
local `next_role_dev` role and database on `127.0.0.1` at port `5432` or `5433`.

The example uses an explicit user UUID to list up to ten active applications with
their companies and interviews. It runs from the terminal and does not authenticate
the caller. The lazy client under `src/server/db` reads the runtime `DATABASE_URL`.
Prisma CLI migration commands can use the separate `DIRECT_URL`.

### Database integration tests

Start the dedicated PostgreSQL test container before running the suite.

```sh
pnpm db:test:start
pnpm test:integration
pnpm db:test:stop
```

`test:integration` runs `db:test:prepare`, which verifies the test database and
role, applies the existing migrations, and checks migration status. Set
`TEST_DATABASE_URL` in `.env` to the published test endpoint on `127.0.0.1:5434`.
The suite uses its own fixtures and requires only the test container. The unit
suite, `pnpm test:run`, works without PostgreSQL.
