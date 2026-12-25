# Resource discovery prototype — product and engineering handoff

Version 0.1 · 2026-08-31 · Working title: Resource Index

## Status and boundaries

English UI, LTR. This file is a historical product specification (version 0.1, 2026-08-31), not a precise description of the current hosted implementation. Since it was written, a D1-backed suggestion endpoint and public resource feed were implemented. Current submissions are auto-approved after automated checks; there is no human moderation queue or account system. Saved collections remain browser-local. The current URL inspection is heuristic and needs further SSRF review before production. Use `docs/PROJECT_HANDOFF.md` for current behavior; this specification records earlier requirements and future beta proposals.

## Core outcome

A product designer can find a resource fitting a real constraint, explain the choice using source-linked information, and find it again. Primary action: evaluate and open a suitable resource. Secondary: save and retrieve. No account wall in front of public discovery.

## Information architecture

| Screen | Prototype navigation | Intended production route | Essential content |
|---|---|---|---|
| Explore/search | `#/` | `/resources?q=&category=&pricing=` | Search, categories, price, results, reset |
| Resource detail | `#/resource/:id` | `/resources/:slug` | Best for, caveat, formats, access, license, source, provider link, save |
| Saved | `#/saved` | `/saved` | Private collection, search, remove/undo, rename |
| Suggest | `#/submit` | `/submit` | URL, title, category, benefit; errors and review status |
| Project brief | `#/brief` | Not part of public product navigation | Prototype instructions and research package |
| Editorial queue | Not built | `/admin/submissions` | Review, reject with reason, publish, archive, audit |

Hash routes are deliberately a prototype shortcut. Production gets canonical URLs and server-rendered public content. `noindex` remains on the private prototype; public indexing is a launch decision.

## Acceptance criteria

| ID | Capability | Acceptance example | Prototype / beta distinction |
|---|---|---|---|
| AC01 | Search | Given a mixed-case query with extra spaces, matching title/use-case/format/tag results appear. Multiple terms must all match. | Deterministic local matching is implemented. |
| AC02 | Filters | Category AND price combine with the query; count updates; reset clears all. Unknown price never passes the Free filter. | No semantic interpretation promised. |
| AC03 | Detail/back | Detail contains the same resource as the card; back restores current query and filters. An invalid ID shows a recoverable not-found state. | Source link and date are distinct from legal verification. |
| AC04 | Save | Repeated save does not duplicate the ID; saved state is visible; only known resource IDs are persisted. | Local demo now; authenticated server-owned data in beta. |
| AC05 | Retrieve | Reloading restores valid local saves; searching Saved searches only the saved set. Empty state points back to Explore. | Device-local is not cloud sync. |
| AC06 | Remove | Removal affects only the saved list, not catalog data; an Undo action restores it without duplication. | Destructive collection deletion is out of prototype scope. |
| AC07 | Suggest | Blank or invalid fields block progress; the server validates public HTTPS URLs and checks obvious canonical duplicates. | Current hosted implementation analyzes, rechecks, and writes an approved record to D1; it is publicly listed without human moderation. This is a risk/decision, not the original spec target. |
| AC08 | Resilience | If local storage is unavailable, show a clear warning; in-memory interaction still works; malformed saved data is ignored. | Production needs network retry, server errors and expired-session states. |
| AC09 | Responsive/a11y | English/LTR, semantic landmarks, visible focus, text labels, reduced-motion support; mobile single-column detail. | Browser, screen-reader and zoom QA remain separate release gates. |
| AC10 | Privacy | No personal form fields, analytics script or cloud persistence in prototype. External links use safe protocol and `noopener noreferrer`. | Beta needs consent/retention policy appropriate to actual markets. |

## Earlier proposed beta data model (not the exact current schema)

- **Resource:** stable ID, unique slug, canonical URL, title, description, status, primary category ID, created/updated timestamps.
- **ResourceFact:** resource ID, field (pricing/license/access), value, evidence URL, checked timestamp, reviewer ID; unknown is a first-class value.
- **Category / Tag / ResourceTag:** controlled labels, stable IDs, synonyms and many-to-many associations.
- **User / Collection / CollectionItem:** owner ID and visibility on collection; unique(collection_id, resource_id); save intent must survive sign-in.
- **Submission:** submitted URL, proposed fields, optional authenticated submitter, status, reviewer, decision reason.
- **ReviewLog:** actor, action, before/after or change summary and timestamp.

Public reads return published resources only. Private collection queries always constrain owner ID on the server. UI hiding is not authorization. No arbitrary URL fetch endpoint is exposed: metadata extraction, if added, needs private-network blocking, redirect limits, response size/time limits, MIME checks and controlled execution. Submitted strings are plain text, not rendered HTML.

Review lifecycle: draft → pending review → approved/published OR rejected with reason; published → archived when invalid. Canonical duplication is a review aid, not perfect identity matching. Retain primary-source evidence; do not copy whole third-party pages or infer rights to screenshots.

## Architecture decisions

Use a modular single application before considering distributed services. Separate catalog queries, search and collection access behind small contracts. Start with database keyword search if real query tests justify it; external search becomes a later replaceable adapter. AI is not required to retrieve or publish. If AI assists tagging, proposed output enters review, never automatic publication.

Prototype delivery uses the generated Sites/Vinext React framework. That is a prototype implementation choice, not a claim that production vendors are settled. Choose production hosting/database/auth after budget, owner eligibility, backup/restore and migration requirements are checked. No payment integration before an explicit business and provider decision.

Proposed beta endpoints: `GET /resources`, `GET /resources/:id`, `GET /me/collections`, `POST /me/collections/:id/items`, `DELETE /me/collections/:id/items/:resourceId`, `POST /submissions`, restricted review endpoints. Validate server-side, rate-limit writes, enforce origin/CSRF protections as appropriate to session design, and make save idempotent.

## Measurement contract (not active tracking)

| Event | Minimal payload | Interpretation |
|---|---|---|
| search_completed | query-length bucket, filter IDs, result count | Query text is not collected by default. |
| resource_opened | resource ID, entry point | Attention, not proven usefulness. |
| provider_opened | resource ID | Potential use; validate in research. |
| resource_saved | resource ID, collection ID | Intent to revisit. |
| saved_resource_reopened | resource ID, coarse elapsed-time bucket | Retrieval signal, not guaranteed success. |
| submission_created | category ID, review state | Content contribution, not publication. |

Avoid emails, raw private notes and arbitrary URLs in analytics. Define retention and consent before instrumentation. Pair events with participants explaining fit and later actual use.

## Release gates

1. Observe real tasks; revise taxonomy and criteria before freezing UI.
2. Seed enough valid resources for tested tasks, with source/date and no fabricated license claims.
3. Test server authorization, duplicate writes, rate limiting, URL validation, account deletion and failed networks.
4. Measure real performance on agreed representative devices; test keyboard, focus, screen reader, zoom and mobile overflow. Targets are not conformance claims.
5. Demonstrate backup restore and data export; set monitoring and incident ownership.
6. Review domain/brand, commercial font/asset rights, actual data handling and provider availability.
7. Owner approves public access. A private prototype is not a public launch.
