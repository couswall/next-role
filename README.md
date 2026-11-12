# Next Role

A focused workspace for managing job applications, recruitment pipelines, interviews,
and recruiter contacts. Milestone 1 prepares the application foundations only.

**Status:** Milestone 1 acceptance is complete. The production build, all six
browser tests, staged-file hook validation, and lockfile review passed on resumption.
Core lint, formatting, type checks, and six unit tests passed previously. See the
[Milestone 1 record](docs/milestones/milestone-1.md) for evidence and scope.

## Development

Use Node.js 22.18+ on the 22.x line, or Node.js 24.x, and pnpm 10.20.0.
With pnpm available on your PATH:

```sh
pnpm install
pnpm dev
```

Visit <http://localhost:3000>. No environment variables or external services are
required for this milestone. On PowerShell, use `pnpm.cmd` if execution policy blocks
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
