# Learn 3D — Build Status

Last updated: 2026-12-17

## Current Milestone Summary

| Milestone | Scope | Status | Playable / Planned |
|---|---|---|---|
| Milestone 1 | Foundations + Chapter 01 (`01a–01c`) + Project 01 | Complete | 3 playable |
| Milestone 2 | Chapters 02–05 (`02a–05c`) + Projects 02–05 | Complete | 12 playable |
| Milestone 3 | Chapters 06–08 (`06a–08c`) + Projects 06–08 | Complete | 9 playable |
| Milestone 4 | Chapters 09–12 (`09a–12c`) + Projects 09–12 | Planned | 12 planned |
| Milestone 5 | Chapters 13–16 (`13a–16c`) + Projects 13–16 | Planned | 12 planned |
| Milestone 6 | PWA service worker, optional deep editors/physics | Planned | Pending |

**Totals**: **24 of 48** core lessons playable (72 graded exercises with replayable variants, 2 progressive hints and worked solutions each, 8 playable chapter projects, 10 interactive labs). **24 of 48** core lessons (`09a–16c`) are honestly marked **Planned** in the roadmap and render a non-playable roadmap preview screen. The 5 optional post-Chapter 16 extensions remain outside the 48-lesson count.

## Completed Lesson IDs (Playable)

- **Chapter 01 — First steps**: `01a` (Move a point), `01b` (Ordered pairs and grids), `01c` (Depth and XYZ)
- **Chapter 02 — Measuring**: `02a` (Fractions and scale), `02b` (Equations and unknowns), `02c` (Pythagoras and distance)
- **Chapter 03 — Angles**: `03a` (Degrees and radians), `03b` (Sine and cosine), `03c` (Circular motion)
- **Chapter 04 — Vectors**: `04a` (Points versus displacements), `04b` (Addition and scaling), `04c` (Length and direction)
- **Chapter 05 — Orientation**: `05a` (Dot product and angle), `05b` (Projection), `05c` (Cross product and normals)
- **Chapter 06 — Matrices**: `06a` (Basis vectors and linear maps), `06b` (Matrix multiplication), `06c` (Determinant and inverse)
- **Chapter 07 — Transforms**: `07a` (Homogeneous points and directions), `07b` (Translation, rotation, scale), `07c` (Pivots and parent frames)
- **Chapter 08 — Cameras**: `08a` (Camera basis and view inverse), `08b` (Orthographic and perspective), `08c` (From camera to screen)

All three reference lessons (`01a`, `04c`, `08c`) are implemented with their exact reference numbers, edge-case guards, and progressive checks.

## Planned Lesson IDs (Not Yet Playable)

`09a–09c`, `10a–10c`, `11a–11c`, `12a–12c`, `13a–13c`, `14a–14c`, `15a–15c`, `16a–16c`.

## Implemented Architecture Highlights

- **Home entry**: `/` opens directly on the Home curriculum page (`Apprendre la 3D pas à pas` in French by default) with all 48 lessons visible and a one-tap **Start lesson 01a** / **Continue** CTA (`/learn` aliases Home; unknown routes redirect to `/`). `LessonPage` is lazy-loaded when opening a lesson.
- **Lazy loading / bundle split**:
  - `CurriculumPage` (Home) is eagerly bundled.
  - `LessonPage` and the interactive labs (`NumberLineLab`, `XyzSpaceLab` with `three`, `OrbitControls`, `RoomEnvironment`, and the remaining 8 labs) are lazy-loaded; `WebGLRenderer`, `BufferGeometry`, `katex`, and `ZodError` counts in the initial `dist/assets/index-*.js` entry chunk are `0`.
  - `katex` JS and CSS are lazy-loaded on first `MathFormula` render.
  - `SettingsView` and Zod backup validation are lazy-loaded; `store.ts` imports only the Dexie database module.
- **Local-only persistence**: Dexie IndexedDB (`lessonProgress`, `attempts`, `reviewQueue`, `projectSnapshots`, `notes`, `preferences`), versioned JSON export/import with Zod validation, preview counts, merge or replace (with automatic safety backup download prior to replace), and a compact error summary generator containing no personal data.
- **Spaced repetition & mastery**: Practiced (all 3 core tasks done) and Mastered (practiced + at least 2 independent hint-free variants including a transfer task) tracked separately. Review intervals default to `1, 3, 7, 14, 30` days (customizable in Settings) and reset to 1 day on error or hint use.
- **3D fallback**: `XyzSpaceLab` detects WebGL2 unavailability, context loss, or the user's `2D wireframe only` preference and renders a matching pure-TypeScript interactive Canvas 2D wireframe view.
- **Localization (French default)**: French (`fr`) is the default language, using short, plain sentences across UI chrome, grading feedback, all 16 roadmap chapters + 5 optional topics, all 24 playable lessons (`01a–08c`), all 10 interactive labs, and all 8 playable chapter projects (`src/content/fr/` + `src/content/localize.ts`). Learners can switch anytime between **FR**, **EN**, and **AR** via the header switcher or Settings; explicit choices (and restored backups containing a locale) persist across reloads. Arabic enables automatic `dir="rtl"` / `lang="ar"` navigation while formulas, axes, and code stay `dir="ltr"`. Locale-aware number parsing accepts decimal commas, Unicode minus, and Arabic-Indic digits.
- **Loading feedback**: `NavigationProgress` (`src/app/NavigationProgress.tsx`) shows an instant indeterminate top progress bar (and a debounced loading toast after 140 ms, respecting `prefers-reduced-motion`) on internal route clicks, browser navigation, and programmatic `navigate()` calls. `Shell` wraps `<Outlet />` in a section-keyed `<Suspense>`, `LessonPage` has its own `<Suspense>`, `LabRenderer` uses a `labId`-keyed `<Suspense>` with `LabLoadingStage`, `SettingsDrawer` displays `DrawerLoadingFallback`, `MathFormula` shows a sibling spinner while KaTeX loads for the first time, and async save/export/import/restore/clear/check buttons display busy spinners.
- **About & Support (`/about`)**: Lazy-loaded trilingual page (`src/features/about/AboutPage.tsx`) linked from the `Shell` footer and `SettingsDrawer`, presenting an overview of Learn 3D and the user-supplied Ko-fi support link (`https://ko-fi.com/P5P21ZQGK2`, `rel="noopener noreferrer"`) with `https://storage.ko-fi.com/cdn/kofi6.png?v=6` and an accessible button fallback if the image fails to load.
- **Pinned visualization (desktop & mobile)**: Registered `h-dvh-safe` and `min-h-dvh-safe` as Tailwind v4 `@utility` rules, moved `.l3d-stage-portrait-*` into `@layer components`, and locked `.l3d-lesson-shell` to `100dvh` (`overflow: hidden`) on `>= 768px`, short landscape phones (`560–767px × < 500px`), and mobile portrait (`< 768px × >= 500px`) so the visualization stays pinned while the inspector scrolls independently. Portrait defaults to balanced 2D (`32dvh`, 176–276 px) and 3D (`37dvh`, 224–316 px) heights with one-tap `compact` (`22dvh`) / `expanded` (`48dvh`) sizing and a `52px` utility-bar collapse when the mobile soft keyboard opens. Standalone `LabsPage` and `ProjectsPage` stages also stay sticky below the header on mobile (`.l3d-mobile-sticky-stage`, `>= 520px` height) and on desktop (`lg:sticky lg:top-[72px]`).
- **SEO & sharing workflows**: Updated `index.html` with French-default SEO `<title>`, `<meta name="description">`, `keywords`, OpenGraph, Twitter tags, and `Schema.org` `WebApplication` JSON-LD. Rewrote `README.md` for bilingual EN/FR search discoverability with curriculum table, FAQ, suggested GitHub topics, and the Ko-fi Support section. Added `.github/workflows/deploy-pages.yml` (with configurable `VITE_BASE_PATH` in `vite.config.ts`) and `.github/workflows/update-gist.yml` (syncs `learn-3d-share.md` and `README.md` to a public Gist via `secrets.GIST_TOKEN`). Removed the unused `esbuild@^0.25.0` devDependency (which clashed with `vite@8.4.4`'s optional peer under npm), synced `bun.lock`, and hardened both workflows (`oven-sh/setup-bun@v2` + `--frozen-lockfile` with `--no-frozen-lockfile` warning fallback if `bun.lock` lags behind `package.json`, plus `npm ci`/`npm install` fallback, Node 22 `check-latest: true`, job timeouts, `enablement: true` on Pages, explicit `--input-type=commonjs` + `GIST_ID` URL normalization + empty-README guard + 30 s fetch timeout in the Gist script, and `testTimeout: 15000` in `vitest.config.ts` plus `asyncUtilTimeout: 5000` in `src/tests/app.test.tsx`).

## Tests & Checks Run

- `npm run typecheck` (`tsc --noEmit` with `strict`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`): passed (0 errors; `e2e/` and `playwright.config.ts` excluded until `@playwright/test` is installed).
- `npm run test` (`vitest run` with `jsdom` + `fake-indexeddb`): 5 test files, 31 tests passed:
  - `src/tests/math.test.ts` (14 tests): reference values for `01a`, `04c`, `08c`, zero/near-zero/non-finite vector rejection, singular 2×2 and 4×4 matrix rejection, pivot rotation, homogeneous clip-before-divide, exact parity against `THREE.PerspectiveCamera` (`matrixWorldInverse`, `projectionMatrix`, `Vector3.project`), seeded RNG, locale number parsing and incomplete draft rejection.
  - `src/tests/grading.test.ts` (7 tests): tolerance `0.5 * 10^-d + 1e-6`, `NaN`/`Infinity` rejection, `01a` sign-reversed feedback, `04c` zero/unnormalized/opposite misconceptions, `01b` XY-swap detection, practiced vs. mastered separation, spaced repetition intervals `1, 3, 7, 14, 30` and error reset.
  - `src/tests/content.test.ts` (3 tests): `validateLessons` over all 24 published lessons (0 errors, 72 exercises, 48 roadmap IDs, 24 planned, cycle check, roadmap status truthfulness), grading every published exercise and variant's expected answer in English, and verifying full French overlay coverage (`01a–08c`), `expected` reference identity, schema validation, and French grading (`Bravo !` / `Cible atteinte !`).
  - `src/tests/storage.test.ts` (3 tests): Dexie persistence, `exportBackup` → `parseBackupJson` → `restoreBackup` in merge and replace modes (with non-null safety backup), malformed payload rejection, tutor error summary.
  - `src/tests/app.test.tsx` (4 tests): mounted `<App />` landing on Home in French (ignoring stale non-explicit `'en'` cache), explicit header language switch persisting across remount, launching `01a` in French, Practice tab wrong-sign feedback (`Vérifie le signe`) + `aria-live` announcement, preserving active Practice tab when switching language mid-lesson via the menu drawer, decimal comma `5,0` grading (`Bravo !`), `1/3` persistence across remount, Arabic RTL toggle in Settings, planned lesson `09a` screen in French (`Coins et triangles reliés`), About & Support route from footer/drawer with Ko-fi link attributes, English switch, and image-error fallback button, plus loading toast on `signalNavigationStart` and accessible `LabLoadingStage`/`DrawerLoadingFallback`.
- `npm run build` (`vite build`): passed; verified `WebGLRenderer`, `BufferGeometry`, `katex`, and `ZodError` are absent (`0` matches) from the initial `index-*.js` entry chunk, and verified responsive `.l3d-lesson-shell` / `md:h-dvh-safe` rules are emitted in the production CSS.
- Static pattern check (`eval(`, `new Function`, `dangerouslySetInnerHTML`, `window.alert`, `window.open`, `backdrop-blur`, external `http(s)://` URLs in `src/` and `index.html`): clean except for the two explicitly user-requested Ko-fi URLs in `AboutPage.tsx`, the JSON-LD `@context` (`https://schema.org`) metadata in `index.html`, and explanatory comments in `XyzSpaceLab.tsx`.
- `npm run test:e2e` (`playwright test`): **NOT RUN in this environment** — `@playwright/test` and Chromium are not installed in this container. Updated runnable tests live in `e2e/smoke.spec.ts` and `playwright.config.ts` covering the French Home landing flow, `01a` practice, decimal comma, reload persistence, header EN/AR switch, wireframe mode, backup export, and viewports `320×568`, `360×800`, `390×844`, `412×915`, `844×390`, `768×1024`, and `1440×900` on both `/` and `/#/lesson/01a`.

## Physical Devices Tested

None. Verification was automated/simulated only (`jsdom` + Vitest + TypeScript + Vite build).

## Known Limitations

- Chapters 09–16 (24 lessons and 8 projects) are planned roadmap entries and not yet playable.
- Interface navigation, labels, grading feedback, roadmap, all 24 playable lessons, 10 labs, and 8 playable projects are translated into simple French (default) and English. Arabic translates interface chrome and enables RTL layout, while Arabic lesson prose currently remains in English.
- Optional late-stage packages (`vite-plugin-pwa`, `codemirror`, `@dimforge/rapier3d-compat`, `@playwright/test`) are intentionally not installed yet.
- Published chapters and KaTeX fonts are bundled locally (only the optional user-requested Ko-fi badge image on `/about` loads externally from `storage.ko-fi.com`, with an inline fallback button if offline). A service worker for offline reload/install is scheduled for Milestone 6.
- Real-browser visual layout, WebGL2 hardware rendering, pinch-to-zoom, and mobile keyboard `visualViewport` behavior have not been verified in Chromium or on physical phones yet.

## Next Task

1. Optionally install `@playwright/test` with Chromium and run `npm run test:e2e` against all 7 target viewports (fixing any overflow or touch-target regressions found).
2. Begin **Milestone 4** (Chapters 09–12: Meshes, Rasterization, Light and surfaces, GPU programming) with lazy-loaded labs, procedural indexed geometry, magnified pixel rasterizer, and safe preset shader exploration.
