# Vedic Math Studio — Learning & Mental Math Trainer

An interactive, bilingual (English & తెలుగు) web application for learning, visualizing, and practicing classical Vedic Mathematics techniques with exact algebraic explanations and real local progress tracking.

> **Preservation note:** The original vanilla HTML/CSS/JS v1 application is preserved untouched on the `main` Git branch and in [`legacy/`](legacy/). Phase 1 bug fixes applied directly to the vanilla version are preserved in [`legacy-fixed/`](legacy-fixed/).

---

## Screenshots

*(Captured directly from the production build via Playwright.)*

| Dashboard (Light Mode) | Dashboard (Dark Mode · తెలుగు) |
| --- | --- |
| ![Dashboard Light](docs/screenshots/dashboard-light.png) | ![Dashboard Dark Telugu](docs/screenshots/dashboard-dark-telugu.png) |

| Interactive Calculator (Nikhilam) | Interactive Calculator (Ūrdhva Crosswise) |
| --- | --- |
| ![Calculator Nikhilam](docs/screenshots/calculator-nikhilam.png) | ![Calculator Urdhva](docs/screenshots/calculator-urdhva.png) |

| Practice Mode with Locked Method & Feedback | Progress Analytics Dashboard |
| --- | --- |
| ![Practice Feedback](docs/screenshots/practice-feedback.png) | ![Progress Dashboard](docs/screenshots/progress-dashboard.png) |

| Learning Library |
| --- |
| ![Learning Library](docs/screenshots/learn-library.png) |

---

## Features

- **Independent Mathematical Engine (`src/math/`):**
  - **Nikhilam Multiplication** (bases `10`, `100`, `1,000`, `10,000`, `100,000`; below, above, and mixed signs with explicit carry & borrow steps)
  - **Ūrdhva Tiryagbhyām** (general *n*-digit vertically-and-crosswise column convolution with right-to-left carry propagation—never uses raw `a * b` as the algorithm)
  - **Squares Ending in 5** (*Ekādhikena Pūrvena*)
  - **Near-Base Squaring** (*Yāvadūnam Tāvadūnīkṛtya*)
  - **Special Multipliers** (`×5`, `×9`, `×11`, `×25`, `×99`) implemented via halving, shift-and-subtract, adjacent digit-pair sums with carries, and quartering rules
  - **Digital Roots** (*Bījāṅka* / repeated digit summation)
  - **Divisibility Tests** for `3`, `9`, and `11` (digit sum & alternating position sum)
- **Interactive Calculator & Rule-Based Recommender:**
  - Automatically inspects user inputs, recommends suitable techniques with plain-language reasoning, and visualizes every step progressively with Previous, Next, Auto-play, and step-dot controls.
- **Learning Library:**
  - Rules, algebraic identities, when to use, scope limitations, common mistakes, worked examples, and one-click links to Calculator and Practice.
- **Practice Modes & 60-Second Speed Test:**
  - Modes: Guided Learning, Unlimited Practice, 20-Question Accuracy Test, Daily Challenge (deterministic date-seeded 10 questions), Custom Practice, Revision Queue (incorrect questions), and 60-second Speed Test.
  - Levels: Beginner, Intermediate, Advanced, Expert.
  - Locked active method per question, anti-duplicate scoring, Enter-key submit & advance, cleared inputs on new questions, strict validation, and monotonic timestamp (`performance.now()`) elapsed timing.
- **Local Progress Tracking (No Fabricated Stats):**
  - Safely migrates legacy `vedicLeaderboard` entries into versioned localStorage (`vedicMathTrainer:v2`).
  - Tracks attempt history, accuracy by technique, rolling accuracy trend, daily streak, speed-test personal bests, and revision queue with empty states and confirmed reset (preserving language & theme).
- **Full English & తెలుగు Localization + Light/Dark Themes:**
  - Complete translation dictionary parity enforced by automated tests (`tests/app/logic.test.ts`), Inter & Noto Sans Telugu typography, and persisted theme/language preferences.

---

## Technology Stack

- **Frontend:** React 18, TypeScript 5, Vite 6, React Router 7
- **Styling:** Tailwind CSS v4, Lucide React icons, Inter & Noto Sans Telugu
- **Charts:** Recharts 2
- **Testing:** Vitest 3 (unit & logic oracle tests), Playwright (E2E flows + screenshots)
- **CI/CD:** GitHub Actions (`.github/workflows/ci.yml`), Vercel (`vercel.json`)

---

## Architecture

```mermaid
flowchart LR
  UI["React Pages<br/>(Dashboard, Learn, Calculator, Practice, Speed Test, Progress)"] --> I18N["i18n Dictionaries<br/>(EN & TE, key parity tested)"]
  UI --> STORE["AppContext & Safe Storage<br/>(vedicMathTrainer:v2 + legacy migration)"]
  UI --> MATH["Pure TS Math Engine<br/>(src/math/*)"]
  MATH --> REC["Rule-Based Recommender"]
  MATH --> GEN["Seeded & Non-Repeating Generator"]
  UI --> VIS["StepVisualizer<br/>(Base, Crosswise, Carry/Borrow, Digit Sum)"]
```

| Path | Responsibility |
| --- | --- |
| `legacy/` | Untouched snapshot of the original v1 vanilla app |
| `legacy-fixed/` | Phase 1 bug-fixed vanilla HTML/CSS/JS version |
| `src/math/` | Pure, framework-free Vedic math algorithms, validator, recommender, and question generator |
| `src/i18n/` | Complete English (`en.ts`) & Telugu (`te.ts`) translation dictionaries + interpolator |
| `src/data/learnContent.ts` | Bilingual learning library entries (rules, formulas, limitations, mistakes, examples) |
| `src/store/` | Scoring rules, timestamp helpers, safe localStorage store with v1→v2 migration |
| `src/components/` | Responsive shell (`Layout.tsx`) and progressive `StepVisualizer.tsx` |
| `src/pages/` | Dashboard, Learn, Calculator, Practice, Speed Test, and Progress views |
| `tests/` | Vitest oracle/logic suites (`tests/math/`, `tests/app/`) and Playwright E2E (`tests/e2e/`) |

---

## Mathematical Examples & Supported Ranges

| Technique | Example | Algebraic Identity | Supported Range |
| --- | --- | --- | --- |
| Nikhilam Multiplication | `98 × 103 = 10,094` | `(B + d₁)(B + d₂) = B(a + d₂) + d₁d₂` | Integers `0` – `99,999` |
| Ūrdhva Tiryagbhyām | `123 × 456 = 56,088` | `Column k = Σ aᵢ·bₖ₋ᵢ` with carry | Integers `0` – `999,999` |
| Squares Ending in 5 | `95² = 9,025` | `(10p + 5)² = 100p(p + 1) + 25` | Integers `5` – `99,995` ending in `5` |
| Near-Base Squaring | `88² = 7,744` | `(B + d)² = B(n + d) + d²` | Integers `0` – `99,999` |
| Special Multipliers | `78 × 11 = 858`, `27 × 25 = 675` | Halve/shift, quarter/shift, `10n−n`, `100n−n`, digit-pair sum | Integers `0` – `99,999,999` |
| Digital Root | `DR(9875) = 2` | Repeated digit sum (`1 + ((n−1) mod 9)`) | Integers `0` – `999,999,999,999` |
| Divisibility (3, 9, 11) | `11 \| 918082` (`3 − 25 = −22`) | Mod 3/9 digit sum; Mod 11 alternating sum | Integers `0` – `999,999,999,999` |

*Note: These techniques are classical algebraic identities that can reduce mental arithmetic steps for specific number patterns; they do not claim universal speedups over standard algorithms or computer hardware multiplication.*

---

## Installation & Local Commands

Prerequisites: **Node.js 22+** and **npm**.

```bash
# Install dependencies
npm install

# Start Vite development server
npm run dev

# Typecheck
npm run typecheck

# Run Vitest unit & logic tests
npm test

# Build production bundle (dist/)
npm run build

# Preview production bundle locally
npm run preview
```

---

## Testing

### Unit & Logic Tests (Vitest)
Covers:
- Nikhilam (below base, above base, mixed-sign borrow, carry overflow, zero-padding, bases 10–10,000, 300 randomized oracle cases)
- Ūrdhva Tiryagbhyām (column sums, carry propagation, asymmetric lengths, 500 randomized oracle cases)
- Squares ending in 5 and near-base squaring (including invalid-input rejection)
- Special multipliers (`×5, ×9, ×11, ×25, ×99`) with carry cases and 200 randomized oracle runs
- Digital roots and divisibility by 3, 9, 11 (300 randomized modulo-oracle cases)
- Recommender, non-repeating question generator, deterministic daily challenge
- Scoring rules, hint penalty, anti-duplicate guards, timestamp timers, streaks, corrupt JSON recovery, legacy `vedicLeaderboard` migration, and 100% EN/TE dictionary key parity

```bash
npm test
```

### End-to-End Browser Tests (Playwright)
Covers calculator recommendation & step navigation, practice submission/feedback/anti-duplicate scoring, full-page reload persistence, English ↔ Telugu switching, dark theme persistence, and timed speed test completion.

```bash
# Using Playwright's bundled Chromium:
npx playwright install chromium
npm run test:e2e

# Or reuse an installed Google Chrome on Windows PowerShell:
$env:PW_USE_CHROME="1"; npm run test:e2e
```

---

## Deployment

### Vercel
This repository includes [`vercel.json`](vercel.json) configured with Vite output (`dist/`) and SPA route rewrites so deep links (`/calculator`, `/practice`, `/progress`, etc.) load cleanly on refresh.

1. Push your branch to GitHub and open/merge a PR to `main`.
2. Import or reconnect the repository in Vercel (Framework Preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`).
3. Every push to `main` deploys automatically.

### GitHub Actions CI
[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs `npm ci`, `npm run typecheck`, `npm test`, `npm run build`, and `npm run test:e2e` on pushes and pull requests.

---

## Roadmap

- Optional printable practice worksheets (PDF export)
- Additional sutras: *Anurūpyeṇa* (proportional sub-bases), *Parāvartya* division, and cube/cube-root mental checks
- Keyboard shortcuts overlay and configurable audio cues
- Optional opt-in cloud sync (only after user requests an account-backed backend)

---

## References & Attribution

- Original repository: [kvvsnarayana/vedic_mathematics](https://github.com/kvvsnarayana/vedic_mathematics)
- Classical sutras popularized by Swami Bharati Krishna Tirtha, *Vedic Mathematics* (1965), paired with standard elementary number theory and polynomial identities for rigorous verification.
- UI icons by [Lucide](https://lucide.dev/), charts by [Recharts](https://recharts.org/), typography via Google Fonts (`Inter`, `Noto Sans Telugu`).
