# Learn 3D — Free Interactive 3D Graphics & Math Course (Three.js / WebGL)

**Learn 3D graphics and 3D math visually, step by step — right in your browser, with no account and no code required to start.**  
*Apprends la 3D, les maths pour la 3D et les bases de Three.js gratuitement, de façon simple et interactive, sur téléphone ou ordinateur.*

**At a glance:** `24 / 48 lessons live` · `72 graded exercises` · `10 interactive 2D/3D labs` · `8 guided chapter projects` · `French (default), English & Arabic (RTL)` · `No account` · `Mobile-first`

---

## Why Learn 3D?

Most beginners trying to **learn 3D**, follow a **Three.js tutorial**, or dive into **WebGL** and **game development** hit the same wall: they get stuck on coordinates, angles (`sin` and `cos`), vectors, dot and cross products, 4×4 matrices, transforms, and perspective cameras.

**Learn 3D** bridges that gap by teaching the visual **math for 3D web development and game developers** *before* the formulas. You only need basic arithmetic to begin. Every concept starts on an interactive canvas — drag a point on a number line, move vectors head to tail, deform a 2D matrix grid, or orbit a 3D camera frustum — and watch the live equations and matching code update as you move.

## Who Is It For?

- **Web developers learning Three.js or WebGL** who want to actually understand `Vector3`, `Matrix4`, `lookAt`, `PerspectiveCamera`, and column-major storage instead of copying snippets blindly.
- **Beginner game developers** (Godot, Unity, Unreal, or custom engines) looking for a hands-on **linear algebra for game developers** primer.
- **Students and visual learners** who prefer seeing geometry move before reading formal notation, in **French** (default), **English**, or **Arabic**.

## Key Features

- **No account or onboarding quiz**: Opens straight on the Home curriculum showing all 48 lessons, with one-tap **Start lesson 01a** / **Continue** (`/learn` also opens Home).
- **Six-stage lesson flow**:
  1. **Predict** what will happen first (with a *"Show me"* option).
  2. **Explore** the live 2D/3D scene with 48×48 px touch steppers, `±` sign toggle, decimal-comma support, presets, undo, and reset.
  3. **Explain** in plain language with symbol definitions and live KaTeX calculation steps that highlight the scene.
  4. **Practice** with Guided, Independent, and Transfer tasks — 2 progressive hints, worked solutions, replayable variants, and targeted misconception feedback.
  5. **Build** by carrying your values straight into the chapter project with automatic checks.
  6. **Review** using customizable spaced repetition (`1, 3, 7, 14, 30` days by default) and a live, annotated, read-only code view.
- **Built for phones and desktops**: Adapts across portrait phones, short landscape phones (with fullscreen stage), tablets (resizable split view), and desktop (collapsible curriculum rail). Every core exercise works without typing code.
- **Fast initial load & clear loading feedback**: Home renders immediately while lessons, Three.js, KaTeX, Zod, and Settings load on demand, with an instant top progress bar, loading toast on slow transitions, and inline spinners on lazy scenes, drawer menus, and save actions.
- **WebGL2 automatic 2D fallback**: The 3D `XyzSpaceLab` falls back automatically (or manually in Settings) to an interactive Canvas 2D wireframe view if WebGL2 is unavailable or disabled.
- **Local-only progress & JSON backup**: Lessons, attempts, review queue, notes, and project snapshots stay in your browser via IndexedDB (Dexie), with Zod-validated JSON export and restore (merge or replace with automatic safety copy).
- **Trilingual (French default)**: Ships in easy, beginner-friendly French across the interface, grading feedback, roadmap, all 24 playable lessons, 10 labs, and 8 projects, with a one-tap **FR / EN / AR** switcher. Arabic switches layout to RTL while keeping math formulas and code left-to-right (Arabic lesson prose currently remains in English).
- **Built-in About & Support page**: Accessible from the footer and navigation menu (`/#/about`).

## Curriculum & Topics Covered

**Current scope:** **Chapters 01–08 (24 lessons, 72 exercises, 8 projects, 10 labs)** are playable today. **Chapters 09–16 (24 lessons)** are shown in the roadmap and marked **Planned** (not yet playable). See [`BUILD_STATUS.md`](./BUILD_STATUS.md) for the exact lesson list, test runs, and limitations.

### Playable Now (Chapters 01–08)

| Chapter | Lessons | Key Topics & Searchable Concepts | Chapter Project | Status |
|---|---|---|---|---|
| **01 · First steps** | `01a–01c` | Move a point, signed numbers, ordered pairs & 2D grids, depth & 3D XYZ coordinates | Room coordinate markers | Playable |
| **02 · Measuring** | `02a–02c` | Fractions & scale, equations & unknowns, Pythagorean theorem & 2D/3D distance | 3–4–5 diagonal ruler | Playable |
| **03 · Angles** | `03a–03c` | Degrees vs. radians, unit circle, sine (`sin`) & cosine (`cos`), circular motion | Constant-radius orbit | Playable |
| **04 · Vectors** | `04a–04c` | Points vs. displacements, vector addition & scaling, vector length & normalization | Constant-speed navigation | Playable |
| **05 · Orientation** | `05a–05c` | Dot product & angles, vector projection, cross product & surface normals | Face normal inspector | Playable |
| **06 · Matrices** | `06a–06c` | Basis vectors & linear maps, matrix multiplication & order, 2×2 determinant & inverse | Inverse transform decoder | Playable |
| **07 · Transforms** | `07a–07c` | Homogeneous coordinates (`w`), translation / rotation / scale (TRS), pivots & parent frames | Hinged door pivot | Playable |
| **08 · Cameras** | `08a–08c` | Camera basis & view matrix (`lookAt` inverse), orthographic vs. perspective, clip space / NDC / screen | Manual wireframe cube | Playable |

### Roadmap (Planned — Not Yet Playable)

| Chapter | Lessons | Planned Topics | Status |
|---|---|---|---|
| **09 · Meshes** | `09a–09c` | Vertices, indexed triangles, winding & culling, smooth vs. flat normals | Planned |
| **10 · Rasterization** | `10a–10c` | Pixels & edge functions, barycentric interpolation, depth & perspective correction | Planned |
| **11 · Light and surfaces** | `11a–11c` | Linear color & sRGB, diffuse & specular lighting, UV mapping & filtering | Planned |
| **12 · GPU programming** | `12a–12c` | Buffers & draw calls, GLSL vertex stage, fragment stage & uniforms | Planned |
| **13 · Motion** | `13a–13c` | Timesteps & easing, Bézier curves, Euler angles, quaternions & SLERP | Planned |
| **14 · Geometry and simulation** | `14a–14c` | Ray intersections & picking, bounds & collisions, fixed-timestep integration | Planned |
| **15 · Advanced rendering** | `15a–15c` | Ray generation & shadows, reflection & sampling, PBR & environment light | Planned |
| **16 · Engineering** | `16a–16c` | Scene graphs & GLB, profiling / instancing / LOD, renderer comparison | Planned |

Five optional extension topics (skeletal animation, procedural terrain, BVH, etc.) also appear on the roadmap outside the 48-lesson count.

## Frequently Asked Questions (FAQ)

**Do I need advanced math to learn 3D graphics here?**  
No. The course assumes only basic arithmetic and introduces each symbol and formula right when you can see and drag it in a live scene.

**Does Learn 3D help with Three.js, WebGL, Unity, or Godot?**  
Yes. Chapters 01–08 cover the shared 3D math fundamentals used everywhere — coordinates, trigonometry, vectors, dot/cross products, matrices, TRS transforms, and projection — using right-handed column-vector conventions that match Three.js and WebGL directly.

**Do I need an account, a keyboard, or a powerful GPU?**  
No account is needed, every core exercise works on a phone touchscreen without typing code, and the 3D lab includes an automatic Canvas 2D wireframe fallback when WebGL2 is unavailable.

**Comment apprendre la 3D en français avec Learn 3D ?**  
L’application s’ouvre directement en français simple (chapitres 01 à 08, 24 leçons, 72 exercices, 10 labos et 8 projets). Tu peux changer de langue (FR / EN / AR) à tout moment en haut de l’écran ou dans les réglages.

## Résumé en français

**Learn 3D** est un **cours gratuit et interactif pour apprendre la 3D** et comprendre les **maths pour la 3D** (coordonnées XYZ, théorème de Pythagore, angles en degrés et radians, sinus et cosinus, vecteurs, produit scalaire et vectoriel, matrices, rotations, pivots et caméras en perspective).

Pensé pour les débutants qui veulent **apprendre Three.js**, découvrir **WebGL** ou créer des jeux vidéo, le site propose des phrases courtes et simples, sans compte ni inscription. **24 leçons sur 48** (chapitres 01 à 08) sont déjà jouables avec 72 exercices corrigés, 10 labos interactifs et 8 projets guidés ; les chapitres 09 à 16 (maillages, pixels, lumière, shaders) sont indiqués comme « Bientôt ».

## Quick Start & Deployment

Learn 3D builds to a static single-page app using hash routing (`HashRouter`), requiring no backend server or redirect rules:

```bash
npm install
npm run dev      # Start Vite dev server on http://localhost:3000
npm run build    # Build production static bundle into dist/
npm run preview  # Preview dist/ locally on port 4173
```

Deploy the generated `dist/` folder to any static host (GitHub Pages, Cloudflare Pages, Netlify, Vercel, or Cloud Run).

### Share with Friends (GitHub Pages & GitHub Gist)

Two GitHub Actions workflows are included under `.github/workflows/`:

1. **Live app on GitHub Pages (`.github/workflows/deploy-pages.yml`)** — Recommended link to send to friends (`https://<username>.github.io/<repo>/`). No secrets required:
   - Push this repository to GitHub (branch `main`).
   - Open **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions** (the workflow also requests automatic enablement; note that GitHub Free requires a **public** repository for Pages, while private repos require GitHub Pro/Team).
   - Every push to `main` (or manual run) uses Node 22 (latest patch, `>= 22.22.2`), installs dependencies from `bun.lock` when present (preferring `--frozen-lockfile` and falling back to an unfrozen install with a warning if the lockfile lags behind `package.json`, or `npm` if no `bun.lock` is present), runs `typecheck` and `test`, builds with `VITE_BASE_PATH=./`, and publishes the live app.
2. **Auto-updated GitHub Gist (`.github/workflows/update-gist.yml`)** — Publishes a clean bilingual share card (`learn-3d-share.md`, linking to your live app) plus `README.md` to a public Gist (GitHub Gist displays text/code and does not host multi-file Vite/Three.js apps directly, so the Gist points friends straight to the live link):
   - Create a GitHub Personal Access Token with **Gist** write permission (classic `gist` scope, or fine-grained *Account permissions → Gists: Read and write*).
   - Add it in **Settings → Secrets and variables → Actions → Secrets** as `GIST_TOKEN`.
   - Run the workflow once (or push to `main`). Open the run summary to copy your new Gist URL and save its ID under **Variables** as `GIST_ID` so future pushes update the same link. (Optional: set variable `APP_URL` if you use a custom domain instead of the default GitHub Pages URL.)

### Scripts

- `npm run dev` — Start the Vite dev server on port 3000.
- `npm run typecheck` — Run strict TypeScript checking (`tsc --noEmit`).
- `npm run test` — Run unit, grading, content-validation, storage, and UI integration tests (`vitest run`).
- `npm run lint` — Run project lint / type checks.
- `npm run build` — Build the production static bundle into `dist/`.
- `npm run preview` — Preview the production build locally on port 4173.
- `npm run test:e2e` — Run Playwright tests in `e2e/smoke.spec.ts` (requires installing `@playwright/test` and a browser binary first).
- `npm run clean` — Remove `dist/`.

## Architecture

- `src/domain/` — Pure TypeScript math (`math.ts`), tolerance-aware grading (`grading.ts`), spaced-repetition & mastery rules (`scheduler.ts`), WebGL probe (`webgl.ts`), and domain types (`types.ts`).
- `src/content/` — Zod schemas & `validateLessons()` (`schemas.ts`), 16-chapter roadmap (`roadmap.ts`), EN/FR/AR UI translations (`translations.ts`), easy-French overlays (`fr/` + `localize.ts`), chapter lesson packs (`chapters/ch01.ts`–`ch08.ts`), lesson registry (`registry.ts`), and chapter projects (`projects.ts`).
- `src/labs/` — Interactive scenes (`NumberLineLab` eager SVG; remaining 9 labs including Three.js `XyzSpaceLab` lazy-loaded via `registry.ts`).
- `src/storage/` — Dexie database schema (`database.ts`) and versioned JSON backup/restore helpers (`db.ts`).
- `src/app/` — Zustand store (`store.ts`), theme/locale sync (`theme.ts`), global shell (`Shell.tsx`), route-transition loading indicator (`NavigationProgress.tsx`), and error boundary (`ErrorBoundary.tsx`).
- `src/features/` — `learn/` (`LessonPage`, `PracticePanel`, `CurriculumPage`), `labs/` (`LabsPage`), `review/` (`ReviewPage`), `projects/` (`ProjectsPage`), `settings/` (`SettingsView`), and `about/` (`AboutPage`).
- `src/ui/` — Shared accessible primitives (`NumericStepper`, `MathFormula`, `FormulaSteps`, `CodeView`, `MatrixDisplay`, `PredictCard`, `LoadingIndicator`, `useKeyboardOpen`).

## Math Conventions

- Right-handed world coordinates: `+X` right, `+Y` up, `+Z` toward the viewer.
- Camera looks along local `−Z`.
- Column vectors (`clip = P × V × M × position`). Matrices display by rows, with an expandable column-major view matching WebGL / Three.js `Matrix4.elements`.
- Radians internally; degrees in beginner controls.
- Screen `Y` points downward (`(0, 0)` at top-left). Clip tests run before dividing by `w`.
- Zero vectors, singular matrices, degenerate triangles, and invalid `w` values return explicit failure results instead of `NaN`.

## Authoring a New Lesson

1. Add a declarative `Lesson` object in `src/content/chapters/chXX.ts` conforming to `lessonSchema` (at least 3 exercises covering `guided`, `independent`, and `transfer`, each with 2 hints and a worked solution).
2. Register the chapter in `src/content/registry.ts` and change the matching entries in `src/content/roadmap.ts` from `'planned'` to `'playable'`.
3. If introducing a new interactive lab, add it under `src/labs/` and register a lazy entry in `src/labs/registry.ts`.
4. Run `npm run test` — `src/tests/content.test.ts` validates schemas, ID uniqueness, vector dimensions, prerequisite cycle freedom, roadmap truthfulness, and grades every exercise and variant's expected answer.

## Discoverability (GitHub Repository Settings)

If you publish this project on GitHub, these search-aligned settings help learners find it (based on common queries in English and French such as *learn 3D*, *learn Three.js*, *3D graphics math*, *math for game developers*, *apprendre la 3D*, and *maths 3D*):

- **Short About description:** `Free interactive 3D graphics & math course for Three.js, WebGL & game dev — coordinates, vectors, matrices & cameras. Mobile-first (FR/EN/AR).`
- **Suggested GitHub Topics:** `learn-3d`, `threejs`, `webgl`, `3d-graphics`, `computer-graphics`, `linear-algebra`, `3d-math`, `math-for-game-developers`, `game-dev`, `interactive-learning`, `educational`, `typescript`, `react`, `apprendre-la-3d`

## Third-Party Notices

Core runtime packages include React, React Router, Zustand, Dexie, Zod, KaTeX (with bundled local fonts), Three.js (MIT), Lucide React (ISC), and Tailwind CSS (MIT). See `package.json` for exact versions.

## ☕ Support

Found this useful? A coffee goes a long way ☕

<a href='https://ko-fi.com/P5P21ZQGK2' target='_blank' rel='noopener noreferrer'><img height='72' style='border:0px;height:72px;' src='https://storage.ko-fi.com/cdn/kofi6.png?v=6' border='0' alt='Buy Me a Coffee at ko-fi.com' /></a>
