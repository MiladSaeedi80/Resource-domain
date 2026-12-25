# Resource Index

Resource Index is an English, dark-first discovery library for useful design and technology resources. This repository contains the working prototype, its research package, API routes, and automated logic tests.

## Start here

For project purpose, product decisions, architecture, current behavior, known limitations, and a section-by-section handoff, read [`docs/PROJECT_HANDOFF.md`](docs/PROJECT_HANDOFF.md) first. It is the current onboarding document and supersedes older research notes where implementation has changed.

## Current state

- Explore, resource detail, Saved, and Suggest routes are interactive.
- Explore starts with nine curated resources in three categories.
- Saved resources and the collection name persist in browser storage on that device.
- Suggest analyzes public HTTPS pages, suggests name/category/reason, then publishes accepted records to the D1-backed catalog. The current public flow auto-approves after checks; there is no human moderation queue or account system.
- `#/brief` and `public/research/` contain product and research context; they are not public product promises.
- This remains a prototype. See the handoff’s safety and release sections before treating it as production-ready.

## Requirements and local setup

- Node.js `>=22.13.0`
- pnpm (the checked-in `pnpm-lock.yaml` is the dependency lockfile)

```bash
pnpm install --frozen-lockfile
pnpm dev
```

The app runs locally at `http://localhost:3000`. If the account-specific `.openai/hosting.json` file is absent, the Vite config starts without D1/R2 bindings; interface work and pure logic tests still run. API routes that need D1 will report that the database is unavailable until a compatible local binding is configured.

## Useful commands

```bash
pnpm test
pnpm exec tsc --noEmit
pnpm lint
pnpm build
```

`pnpm test` uses Node’s built-in test runner and `--experimental-strip-types`. Tests cover catalog integrity and filtering, safe community-resource mapping, URL/content inspection, request-size limits, and URL-to-flame progress. A green build or test run does not replace browser, accessibility, security, or user testing.

## Main folders

- `app/`: application entry, global styles, API route handlers.
- `components/`: workspace, page components, visual systems, and UI controls.
- `lib/`: catalog, local state, resource mapping, and suggestion analysis/inspection.
- `drizzle/`: SQLite/D1 schema migrations.
- `tests/`: automated pure-logic tests.
- `public/research/`: research and product artifacts available to the prototype.

Do not commit `.env*`, `.dev.vars*`, credentials, production database exports, or other private data. Account-specific Sites hosting metadata should be created separately in the destination account and is intentionally not required to compile the source.
- public/logos/ and public/previews/ contain image assets.
- The public repository omits owner-supplied YekanBakh font files until redistribution rights are confirmed. Persian docs use installed system fonts as a fallback.
