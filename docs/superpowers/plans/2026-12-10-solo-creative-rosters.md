# Solo, Créatif et Commémoration Implementation Plan

> **For agentic workers:** Implement this plan task-by-task in the current repository. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add separate Solo, reserve, Creative and memorial rosters while keeping generated opponents temporary and simulations reload-safe.

**Architecture:** Keep the existing personal Solo tribute in `GameState.tributes`, add a waiting reserve and an isolated Creative collection, and store participant snapshots plus source/commemoration eligibility in each simulation. A deterministic injectable random source builds exactly 23 or 47 generated opponents around the single personal Solo tribute.

**Tech Stack:** Next.js 16, React 19, TypeScript, Node test runner, existing offline narrative and biography libraries.

**Spec:** `docs/superpowers/specs/2026-12-10-solo-creative-rosters-design.md`

## Global Constraints

- A simulation contains 2–48 participants.
- Solo quick start offers 23 generated opponents (24 total, 2 per district) or 47 generated opponents (48 total, 4 per district).
- Solo has at most one assigned personal tribute; reserve and Creative entries remain separate.
- Generated opponents are never stored in personal or Creative collections and never enter Commémoration.
- Only the personal Solo tribute is eligible for Commémoration; Creative and multiplayer deaths are excluded.
- All character generation is local and uses injectable randomness; no AI or external API.
- Preserve older saves and the multiplayer JSON/database contract.

## Review Focus

- Legacy saves with several Solo characters: preserve extras in the reserve; test migration.
- Reload during a quick Solo simulation: all generated participants must still resolve in UI and narrative.
- A generated opponent death: no memorial record is created.
- A Creative death: its saved Creative profile remains and no memorial record is created.
- Repeated elimination processing: never create duplicate memorial entries.

---

### Task 1: Pure quick-roster generation and eligibility contracts

**Files:**
- Create: `lib/tribute-roster.ts`
- Create: `tests/roster-modes.test.mjs`
- Modify: `package.json`

**Interfaces:**
- Produce `generateQuickSoloRoster(player: Tribute, generatedCount: 23 | 47, random?: RandomSource): Tribute[]`.
- Produce district-balanced opponents with complete names, ages, descriptions, stats, traits and locally generated biographies.
- Tests must prove exact counts, exactly 2 or 4 participants in each district, the player's single identity, unique IDs, and no identical synthetic names in a generated roster.

- [ ] Write the tests first.
- [ ] Run `npm run test:rosters` and confirm the missing generator causes the expected failure.
- [ ] Implement the local random generator using district profiles and the existing biography library.
- [ ] Run `npm run test:rosters` and confirm it passes.

### Task 2: Model, simulation snapshots and memorial rules

**Files:**
- Modify: `lib/model.ts`
- Modify: `lib/narrative.ts`
- Create: `lib/memorial.ts`
- Modify: `tests/roster-modes.test.mjs`
- Modify: `tests/districts.test.mjs`
- Modify: `tests/narrative.test.mjs`

**Interfaces:**
- Add `unassignedTributes`, `creativeTributes`, `memorial`, and `creativeSimulation` to `GameState`.
- Add participant snapshots, source (`solo`, `creative`, `multijoueur`) and eligible memorial IDs to `SimulationState`.
- Preserve old saves with safe defaults; old Solo entries beyond the first are migrated into the reserve only in Solo normalization.
- Record an elimination only when its ID is explicitly eligible; store the full tribute snapshot and event/day metadata.

- [ ] Write failing tests for save migration, simulation participant recovery, eligibility, and idempotent memorial recording.
- [ ] Run the targeted tests and verify their expected failures.
- [ ] Implement model parsing, normalization, snapshots and memorial helper.
- [ ] Run narrative, roster and district tests.

### Task 3: Solo and Districts user flows

**Files:**
- Modify: `app/page.tsx`
- Modify: `app/interfaces/panem-computer-hardware.css`
- Modify: `scripts/check-interface-design.mjs`

- [ ] Add the distinct Districts sub-tabs and reserve assignment workflow.
- [ ] Enforce one active personal Solo tribute and keep reserve profiles assignable later.
- [ ] Add the 23/47 quick-start choice and create the balanced roster when launching.
- [ ] Record and remove the personal tribute on elimination; do not record generated opponents.
- [ ] Add Commémoration grouped by district with portrait and full biography.
- [ ] Keep all pages and sub-pages in the existing blue/CRT design, responsive in portrait and landscape.
- [ ] Extend the interface design checker for the new navigation and distinct collections.

### Task 4: Creative mode and independent simulation

**Files:**
- Modify: `app/page.tsx`
- Modify: `lib/model.ts`
- Modify: `scripts/check-interface-design.mjs`

- [ ] Add the Creative entry in the terminal menu.
- [ ] Add independent create/edit/duplicate/select flows backed only by `creativeTributes`.
- [ ] Launch and advance a 2–48 participant Creative simulation using its own simulation slot.
- [ ] Ensure Creative deaths leave profiles in the Creative registry and do not enter Commémoration.
- [ ] Provide Creative roster and arena state screens with the shared narrative engine.

### Task 5: Verification and compatibility

**Files:**
- Review all changed files and workflow output.

- [ ] Run `npm run typecheck`.
- [ ] Run `node scripts/check-interface-design.mjs`.
- [ ] Run `npm run test:narrative`, `npm run test:districts`, `npm run test:rosters`, `npm run test:multiplayer`, and `npm run test:finalization`.
- [ ] Run `npm run build`.
- [ ] Verify GitHub Actions and Cloudflare Pages deployment for the final commit.
- [ ] Report that automated responsive checks passed without claiming unperformed physical-device testing.
