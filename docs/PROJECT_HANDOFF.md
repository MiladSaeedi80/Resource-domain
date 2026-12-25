# Resource Index — Project Handoff

**Purpose:** Give a new ChatGPT/Codex account enough reliable context to continue this project without depending on the old account’s chat history.

**Prepared:** 2026-12-25  
**Product name:** Resource Index (working name)  
**Current implementation:** Research prototype / early hosted prototype  
**Primary UI language:** English, left-to-right  
**Research brief language:** Persian, right-to-left  
**Live prototype:** <https://resource-index-research-milad.milad138001.chatgpt.site/>

> This handoff describes code as it exists now. Older research notes and some copy in the in-app Persian brief can describe an earlier prototype state. The live implementation and this document take precedence where they disagree.

## 1. Executive summary

Resource Index helps product designers and adjacent digital-product teams discover, evaluate, and revisit useful resources. It is intentionally more than a visual directory: resource details should make usefulness, access, caveats, and evidence legible so a person can make a reasoned choice.

The current app is a responsive, dark-first React/TypeScript site. It has a curated nine-item starting catalog, category/search/filter interactions, resource details, device-local Saved collections, and an end-to-end Suggest flow. The suggestion flow inspects a submitted public web page, proposes editable details, and writes accepted records into a D1-backed database that the public library reads.

The current suggestion endpoint sets records to `approved` and returns them as published immediately. There is **no human review queue, reviewer interface, account system, or durable user-owned Saved collection**. Security checks exist, but the public URL fetch still needs a production-grade SSRF design and testing. Do not describe the current flow as moderated or production-certified.

## 2. Product purpose and intended outcome

### User problem

Design and product work involves repeatedly finding tools, references, assets, and learning material. A bare list of links makes users rediscover context and compare resources without enough evidence.

### Intended outcome

A product designer can:

1. Find a resource that fits a real task or constraint.
2. Understand what it is useful for, what to verify, and where the evidence came from.
3. Open the provider’s original page.
4. Save the resource and return to it later.
5. Suggest a relevant resource with minimal effort.

The primary outcome is a good resource decision. Browsing, saving, animation, and submission are supporting interactions.

### Audience and scope

- Primary: product and interface designers.
- Adjacent: researchers, developers, and digital product teams.
- Resource scope: design, technology, IT, software, product work, and relevant learning resources.
- Categories currently in the UI and database: `Icons`, `Colors`, `Inspiration`.
- The category set is intentionally small for the prototype. Do not expand it without checking whether the library structure and user tasks support it.

## 3. Product principles and decisions

1. **Show the source.** Link to the provider’s page and treat provider terms as changeable.
2. **State uncertainty.** Unknown pricing or reuse terms must remain unknown; do not turn an absence of evidence into a positive claim.
3. **Explain use and trade-offs.** A resource entry should answer “when is this useful?” and include a caveat where one matters.
4. **Do not gate public discovery behind an account.** An account may become necessary for cross-device/private Saved features, but not for finding public resources.
5. **Keep writes idempotent and validated.** Duplicate saves/submissions and malformed data should not silently create inconsistent records.
6. **Keep source material and generated previews distinct.** The app links to providers; its own screenshot assets are prototype previews, not provider-authorized assets by default.
7. **Use progressive disclosure.** Suggest initially asks for a resource URL; analysis prepares details, and a review surface lets a user edit before submitting.
8. **Treat AI/heuristics as suggestions.** Current automatic metadata classification is heuristic, not authoritative. It must not be presented as a verified human decision.
9. **Keep animation in service of hierarchy.** Shared title motion, subtle background atmosphere, restrained accents, and reduced-motion support are part of the current visual direction.
10. **Protect the URL-inspection boundary.** User-entered URLs are untrusted server-side input. Browser validation alone is not a security control.

### Visual language

- Dark base across the library and Saved experience.
- High contrast white/soft-gray type, restrained purple light, low-opacity geometric atmosphere, and subtle dotted textures.
- Cards and controls use consistent spacing, rounded corners, and transitions. Main buttons are usually light filled; secondary controls are dark/outlined.
- Suggest has a focused one-field first state, a low-positioned horizon glow, an animated flame that tracks URL progress, then a responsive review dialog/sheet.
- Saved is full-width without the library sidebar. Category folders, one-line empty-state heading, a colorful folder illustration, and beam/collision animation help the page feel like a personal collection.
- Letter spacing on display titles uses a shared, moderate tracking token. Avoid setting unrelated tracking values on each H1.
- Preserve mobile legibility, keyboard focus, and reduced-motion behavior when tuning animation.

## 4. Current route and interaction map

| Route | Current behavior | Main implementation |
|---|---|---|
| `#/` | Search, category tabs, price/sort controls, resource cards, save/like actions | `components/resource-workspace.tsx`, `lib/catalog.ts` |
| `#/resource/:id` | Resource use case, caveat, formats, access, license, source link, provider link, save action | `components/resource-workspace.tsx` |
| `#/saved` | Full-width Saved page, category folders, filter, search, remove/undo, rename, empty state | `components/saved-page.tsx`, `components/saved-page.css`, `lib/local-state.ts` |
| `#/submit` | Enter a link, inspect it, review editable details, publish, show success | `components/resource-workspace.tsx`, `lib/suggestion-*`, API routes |
| `#/brief` | Persian product/research brief, internal prototype notes and research links | `components/resource-workspace.tsx`, `public/research/` |

The app uses hash routing inside one workspace component. It does not yet have canonical server-rendered routes for each screen.

### Explore and details

- The initial catalog has nine records split evenly across the three categories.
- Search is local, normalized, and multi-term. Category and price filters combine with the query; sorting is local.
- Resource facts in `lib/catalog.ts` have an evidence/source URL and a `lastVerified` date. “Verified” here means the project’s desk-review contract, not legal certification or a current live check.
- External links should stay on official/provider destinations and use safe new-tab attributes where relevant.

### Saved

- Saves and collection name are stored in browser local storage. They do not sync across devices and are not an account-based private cloud collection.
- The UI groups saved entries by the three categories, provides quick access/search, and supports remove plus undo.
- Storage restoration sanitizes shape, duplicate IDs, and unknown IDs.
- The Saved page’s full-width navigation is separate from the Explore sidebar.

### Suggest

Current sequence:

1. User enters a URL in the first and initially visible field.
2. `POST /api/suggestions/analyze` performs rate limiting, payload validation, public HTTPS URL checks, page retrieval, page-type/size/time checks, topical relevance checks, and heuristic metadata extraction.
3. The UI shows proposed resource name, category, and reason in a review dialog (desktop) or responsive sheet-like surface (mobile); the user can edit them.
4. `POST /api/suggestions` repeats the critical URL and page inspection checks, checks catalog/database duplicates, then inserts the record with status `approved`.
5. The client shows success and adds the response to the current session’s resource list; public reads include approved D1 rows.

The analysis is deterministic heuristic parsing of title/meta/headings/body text. It is not an external LLM call and does not guarantee accurate identity, category, quality, safety, pricing, or licensing.

## 5. Architecture and repository map

### Stack

- React 19, TypeScript 5.9, Vite 8, Vinext 1 beta, Tailwind CSS 4.
- Cloudflare Vite plugin / Workers-compatible runtime.
- Cloudflare D1 (SQLite-compatible) for community submissions and rate limits when correctly bound.
- Lucide icons, shadcn-oriented component structure, local CSS for page-specific visual behavior.
- Node built-in test runner; Oxlint and TypeScript available for checks.
- Package manager lockfile: `pnpm-lock.yaml`.

### Key files

| Path | Responsibility |
|---|---|
| `app/page.tsx` | Root app entry |
| `app/layout.tsx` | Document metadata and root direction/language |
| `app/globals.css` | Shared tokens, global controls, layout and animation primitives |
| `app/api/suggestions/analyze/route.ts` | Link analysis HTTP endpoint |
| `app/api/suggestions/route.ts` | Final write/publication endpoint |
| `app/api/resources/route.ts` | Public list of approved community submissions |
| `components/resource-workspace.tsx` | Main route shell, Explore/detail/Suggest/brief flows |
| `components/saved-page.tsx` | Saved collection experience and empty illustration/beam animation |
| `components/saved-page.css` | Saved layout, folder cards, illustration, beams, responsive rules |
| `components/heading-consistency.css` | Shared heading tracking and title gradient rules |
| `components/ui/split-text.tsx` | Reusable animated display-title text |
| `components/ui/*` | UI building blocks and controls |
| `components/library-dark.css`, `interaction-polish.css`, `suggest-*.css` | Layered visual treatments. Inspect cascade/order before changing styles. |
| `lib/catalog.ts` | Static curated catalog, validation, search/filter/sort |
| `lib/local-state.ts` | Local save/restore/remove/undo behavior |
| `lib/community-resource.ts` | Safe mapping of D1 rows into catalog-shaped public records |
| `lib/suggestion-analysis.ts` | URL validation, metadata parsing, topical classification and suggested text |
| `lib/suggestion-inspection.ts` | Server-side retrieval limits, redirect policy, page checks and payload limits |
| `lib/suggestion-server.ts` | D1 access, rate limiting, submitter ID helper |
| `lib/suggestion-progress.ts` | Flame fill calculation for the URL input |
| `drizzle/0000_submission_queue.sql` | D1 table/index/check constraints for submissions and rate limits |
| `tests/*.test.ts` | Pure logic and validation tests |
| `public/research/` | Research artifacts and product notes; some predating the live submission flow |

### Runtime and configuration

`vite.config.ts` uses Vinext, the Sites plugin, Tailwind’s PostCSS plugin, and Cloudflare. Account-specific `.openai/hosting.json` controls local D1/R2 binding names in the original environment. The portable checkout must not depend on the old account’s file; the config now treats it as optional. Without a local D1 binding, interface work/tests can run, but D1 API operations cannot be exercised locally.

The production Site has a D1 binding named `DB` in its hosting environment. A new account/Site must create or attach its own database and apply the SQL migration before expecting submission routes to work. A code push alone does not move the old account’s D1 data or secrets.

## 6. Data model and request behavior

### D1 tables

`suggestions` stores:

- `id` UUID text primary key.
- `canonical_url` unique, used to prevent duplicate canonical submissions.
- `source_url`, `resource_name`, `category`, `reason`.
- `page_title`, `page_description` extracted from the fetched page.
- `status` constrained to `pending`, `approved`, `rejected`.
- `submitted_by` nullable; `created_at` timestamp in milliseconds.

`suggestion_rate_limits` stores a hashed action/subject key, window start, and attempt count. Analyze allows 12 attempts per hour; submit allows 6 per day. These limits are implementation-level controls, not a complete abuse-prevention system.

### Current publication semantics

- Submit inserts with status `approved` immediately.
- `GET /api/resources` reads `approved` rows and returns them publicly, with a short cache policy.
- “Suggestion” currently means direct publication after automated checks. It does **not** mean queued for an editor.
- Duplicate checking queries the static catalog and D1. The unique canonical URL is an additional database-level guard.
- A write is validated again on the final submit endpoint; the client cannot bypass the server-side page checks by skipping the preview.

## 7. Security, privacy, and known limitations

### Existing protections

- Suggest URLs require HTTPS, a standard public hostname, no URL credentials, no non-standard port, and no obvious login/private route.
- URL query keys that look like access secrets are rejected; common tracking data and fragments are stripped for canonical comparison.
- Fetches use manual redirect handling (redirect responses are rejected), an 8-second abort timeout, HTML/XHTML content-type checks, and a maximum page size.
- Request JSON body has an explicit size cap.
- Rate limiting is stored in D1; keys are SHA-256 hashes of action plus the authenticated user ID header or Cloudflare connecting IP header.
- User-provided names/reasons are normalized and length-limited; database category/status constraints are applied.
- External page HTML is reduced to text/meta fields and is not rendered as trusted markup.
- No analytics/telemetry SDK is present in the app code found during the repo scan.
- `.env*` is gitignored. No credential-shaped strings were found in the tracked source scan; matches were validation code and test fixtures.

### Important open risks

1. **SSRF and DNS rebinding:** hostname syntax checks do not prove that DNS resolves to a public IP. Fetching attacker-controlled hostnames from a Worker may reach private/internal or changing targets depending on platform networking. Before production, use a supported egress/proxy strategy that validates resolved IPv4/IPv6 addresses, blocks reserved ranges, revalidates every redirect/connection target, and is tested against DNS rebinding. Current redirect rejection helps but does not solve DNS resolution risk.
2. **Immediate public approval:** automated topical and metadata heuristics are not human moderation. Spam, harmful links, or false positives can appear publicly. Add a real `pending` workflow and authenticated/admin review before broad public use, or make the product decision that automatic publication is acceptable and add strong abuse operations.
3. **Identity headers:** `oai-authenticated-user-id` is meaningful only if the hosting platform reliably injects/strips it. Do not trust a client-supplied copy in a different deployment. Establish auth/session and proxy header boundaries explicitly.
4. **Rate-limit trust and scaling:** IP-based limits can be shared/rotated and can be affected by proxy configuration. D1 counter contention and retry behavior need load tests. Add server-side abuse monitoring and clear operational limits.
5. **No deletion/appeal/admin workflow:** there is no UI or audited process to review, remove, correct, or appeal a published submission.
6. **Moderation/content quality:** topical regex checks and metadata extraction can be evaded or misclassify pages. Treat all generated values as user-editable, untrusted content.
7. **Saved privacy:** current Saved data is device-local. Browser access by another person on the same profile can expose it; no server privacy guarantees or sync exist.
8. **Data lifecycle:** retention, export, backup/restore, migration, incident response, and deletion policy have not been implemented/documented operationally.
9. **Evidence freshness:** static catalog facts carry a review date from the research snapshot. Recheck sources before relying on pricing/license/access data.
10. **Asset rights:** the owner-supplied YekanBakh font files are intentionally omitted from the public GitHub repository because redistribution rights are not established. Persian documents use system-font fallbacks. Add the font files only after confirming the license permits redistribution.

Do not call the URL checks a security certification. Test the actual host runtime and egress behavior before exposing submissions widely.

## 8. Research and evidence package

- `public/research/01-Design-Kickoff-FA.md`: Persian kickoff and framing.
- `public/research/02-Competitor-Evidence.md`: competitor notes.
- `public/research/03-Product-Spec-EN.md`: earlier English product spec. It predates the current live database-backed submit/publish behavior and must be reconciled before use as an implementation contract.
- `public/research/04-Research-Test-Plan-EN.md`: research test planning.
- `public/research/brief-fa.html`: styled Persian project brief.

These are desk research and product artifacts, not proof of completed user research. Do not claim interviews or usability validation unless actual evidence is added.

### Research conclusion to preserve

The familiar features (directory, search, category, save) are not by themselves a defensible differentiator. The product hypothesis is that clearer task fit, practical caveats, source-linked facts, and reliable return/retrieval help users choose and reuse resources. This needs user testing; it is not validated yet.

## 9. Work completed and decision history

This summarizes the project’s major established decisions from prior work; it is not a full transcript.

1. Started as a curated discovery library with nine real resource providers, three categories, local search/filter, detail pages, and browser-local save.
2. Adopted a dark-first UI and iteratively aligned navigation, buttons, input radius/spacing, typography, and hover transitions.
3. Built a focused Suggest page: one URL input first, analysis states/errors, metadata-derived editable fields, responsive review surface, full-width publish action, and success feedback.
4. Added safety gates for public HTTPS URLs, obvious credential/private/login patterns, redirects, file types, response size/time, request size, topical relevance, duplicates, and rate limits.
5. Connected Suggest to D1. Current endpoint writes approved records that the library fetches; this is real publication and not merely a local preview. The earlier product spec’s “preview only / no server submission” statements are stale.
6. Redesigned Saved around category folder cards and a distinct empty state, removed its sidebar/count copy, adjusted full-width layout, standardized display tracking, reused title animation, and refined collision beams/illustration colors.
7. Kept public discovery and Saved separate: public catalog records vs. per-browser Saved IDs. No account model has been added.
8. Chose to retain the current React/Vinext/Sites implementation for the prototype and defer production provider decisions. The new GitHub checkout should be portable; the existing Sites metadata/database remains account-bound.

## 10. Tests and validation

At handoff preparation, the project’s automated suite contains 27 tests across catalog, community mapping, suggestion analysis/inspection, request limits, and URL flame progress. The latest run passed all 27. `pnpm exec tsc --noEmit` passed after fixing link/button prop narrowing in the Flow and Shiny button components. The Vinext build passed. `pnpm lint` is not clean: Oxlint reports existing issues in generated UI primitives (`components/ui/*`), accessibility patterns and image elements in `resource-workspace.tsx`, and promise handling in tests, plus chart template typing. The unused legacy suggestion form that had also failed lint was removed because it contradicted the current D1-backed publication flow. Do not claim that full-project lint passes.

Validation commands for a fresh checkout:

```bash
pnpm install --frozen-lockfile
pnpm test
pnpm exec tsc --noEmit
pnpm lint
pnpm build
```

The broad lint command reports existing issues. Fix and document them in a dedicated cleanup rather than suppressing rules broadly. Also perform browser checks for `/`, `#/saved` in empty and populated states, `#/submit` through analyze and publish, mobile widths, keyboard/focus behavior, and reduced motion. Do not run a real public submission as a test against the production D1 database.

## 11. Handoff and setup on the new system/account

1. Sign in to the intended GitHub account and open this repository as a Codex project.
2. Clone/check out the repository on the new machine. Keep it private because of the included font asset and until distribution rights are confirmed.
3. Use Node `>=22.13.0`, install dependencies with `pnpm install --frozen-lockfile`, then run tests and build.
4. Review this document before changing the product. Read `README.md`, then the four research artifacts if making product/taxonomy decisions.
5. For UI work, start with `components/resource-workspace.tsx`, `components/saved-page.tsx`, `app/globals.css`, and the imported page-specific CSS files. The CSS cascade is layered; check import order and computed styles before adding another override.
6. For submission/API work, trace the browser form → `/api/suggestions/analyze` → inspection helpers → review surface → `/api/suggestions` → D1 → `/api/resources` → `lib/community-resource.ts`.
7. Do not copy the old `.openai/hosting.json`, tokens, credentials, or database files into GitHub. Create new account-specific hosting metadata and D1 binding in the destination account; migrate D1 data only through a deliberate reviewed export/import.
8. Keep Saved behavior local unless there is a separate approved product and privacy design for accounts and cloud collections.
9. Before public launch, settle moderation/approval, SSRF-safe outbound fetching, auth and header trust, abuse limits, data retention, backups, user research, and asset rights.

## 12. Immediate next steps (priority order)

### P0 — safe operations

- Resolve the SSRF/DNS-rebinding design for URL inspection in the target runtime.
- Decide if public submissions should be auto-published. Recommended default: store as `pending`, then add a protected review/publish path.
- Define actual trusted identity source, rate-limit strategy, alerting, takedown, retention and backup/restore.
- Apply the D1 migration and test the new account’s staging database before pointing a public Site at it.

### P1 — portable repository and product clarity

- Keep the GitHub repository private and verify all assets/licenses.
- Reconcile older research docs and the Persian `#/brief` copy with real current behavior.
- Decide how the new account will own/deploy the production Site and database; code transfer alone will not move the old Site’s D1 data.
- Replace the current hash-only routes when SEO/deep-link requirements are decided.

### P2 — validate experience

- Run the planned task-based study with real participants; capture findings rather than assumptions.
- Test empty/populated Saved, search/filter, a valid suggestion, rejected/unreachable/unrelated URLs, duplicate submits, rate limits, database errors, and mobile/keyboard/reduced-motion behavior.
- Revisit taxonomy, content fields, and evidence freshness based on observed tasks.

## 13. Vocabulary for future project work

- **Resource:** a catalog entry with a provider URL and useful contextual facts.
- **Suggestion/submission:** a proposed resource entering the submission endpoint. In current code it is auto-approved after checks; in a future moderated design it should start `pending`.
- **Saved:** a device-local set of known resource IDs, not account sync.
- **Analysis:** deterministic metadata and topic heuristics based on the fetched public page, not human verification and not an LLM.
- **Evidence URL:** a provider/source link used to inspect a claim; it is not a guarantee that every fact remains current.
- **Review:** currently a user-facing edit step in the modal/sheet. It is not editorial moderation.

