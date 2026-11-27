# PII Shield — Prompt & Engineering Log

## 1. Initial Scaffolding & Architecture

**Goal:** Build **PII Shield**, a client-side React + TypeScript + Tailwind CSS web application using Vite that runs 100% in the browser with zero external API calls.

### Core Architecture & Features Implemented
- **Stack:** Vite 7, React 19, TypeScript (strict), Tailwind CSS v4 (`@tailwindcss/vite`), `lucide-react` (bundled locally), and Vitest for unit testing.
- **Zero-Network Guarantee:** No external fonts, CDNs, telemetry, or fetch requests. All detection, validation, masking, pseudonymization, `FileReader` parsing, clipboard export, and `Blob` file downloads execute locally in browser memory.
- **Detection & Redaction Engine (`src/lib/piiEngine.ts`):**
  - Supports 6 PII categories with priority-ordered non-overlapping resolution:
    1. **Email**
    2. **Credit Card** (Luhn checksum validated via `passesLuhn`)
    3. **Indian PAN** (`[A-Z]{5}\d{4}[A-Z]`)
    4. **Aadhaar** (12-digit UIDAI patterns with Verhoeff disambiguation against unformatted `91` Indian mobile numbers via `passesVerhoeff`)
    5. **IP Address** (IPv4 and IPv6)
    6. **Phone** (`+91`, US, and international formats)
  - Supports 3 redaction modes:
    - **Full Mask** (`[REDACTED:TYPE]`)
    - **Partial Mask** (preserves non-sensitive prefix/last-4 context)
    - **Consistent Pseudonymization** (deterministic per-entity surrogate tokens such as `[EMAIL_01]`, `[PHONE_01]`, `[PAN_01]`)
- **Dark-Mode-Ready Dashboard UI:**
  - `src/components/Header.tsx`: Title, `"100% Client-Side • Zero Data Leaves Your Browser"` badge, 1-click `"Load Sample Noisy Data"` button, `"Clear"` button, and a `<meta name="color-scheme">` theme toggle (`src/hooks/useColorScheme.ts`).
  - `src/components/ControlToolbar.tsx`: Drag-and-drop / `.txt` & `.csv` upload via the browser `FileReader` API, segmented redaction mode toggle, and individual PII category toggle chips with live counts.
  - `src/components/AuditSummaryBar.tsx`: Total/unique entity counts, sanitized character count, category breakdown badges, `"Copy Sanitized"`, and `"Download Sanitized File"`.
  - `src/components/DiffWorkspace.tsx`: Collapsible raw text paste/edit input paired with a responsive two-column synchronized-scroll diff view (`Original (Highlighted)` on the left, `Sanitized Output` on the right).

---

## 2. Boundary False-Positive Bug & Fix

### Problem
When a non-Luhn 16-digit hyphenated number (such as `1234-5678-1234-5678`) was analyzed:
1. `collectCreditCardMatches` correctly rejected it because `passesLuhn('1234567812345678')` returned `false`.
2. However, `collectAadhaarMatches` falsely matched the trailing 12 digits (`5678-1234-5678`), because `-` acted as a delimiter allowed by `(?<![\d.])` and `(?![\d.])` (just as `-` acts as a `\b` word boundary), allowing substrings inside longer hyphenated digit sequences to match.
3. `collectPhoneMatches` had a similar risk with `(?<![\w.])` / `(?![\w.])` around `-`-delimited sequences.

### Fix (`src/lib/piiEngine.ts`)
- Updated `collectAadhaarMatches` to use strict negative lookbehind and lookahead boundaries excluding digits, dots, and hyphens:
  ```ts
  const regex = /(?<![\d.-])(?:[2-9]\d{3}[ -]\d{4}[ -]\d{4}|[2-9]\d{11})(?![\d.-])/g;
  ```
- Updated `collectPhoneMatches` to also exclude hyphens in both boundary assertions:
  ```ts
  const phoneRegex =
    /(?<![\w.-])(?:\+\d{1,3}[-.\s]?(?:\(\d{1,4}\)[-.\s]?)?(?:\d[-.\s]?){6,12}\d|\(\d{3}\)[-.\s]?\d{3}[-.\s]?\d{4}|(?:0|91[-.\s]?)?[6-9]\d{4}[-.\s]?\d{5}|\d{3}[-.\s]\d{3}[-.\s]\d{4})(?![\w.-])/g;
  ```
- Added a regression unit test in `src/lib/piiEngine.test.ts` verifying that non-Luhn 16-digit hyphenated inputs (`1234-5678-1234-5678`, `Ref: 2345-6789-1234-5679`, `Token: 9876-5432-1098-7654`) yield `0` PII matches across all categories and leave the text untouched.

---

## 3. Final Verification Results

- **Unit Tests (`vitest run`):**
  - `src/lib/piiEngine.test.ts`: **7 passed** (7/7 tests passing in 7ms):
    1. Luhn & Verhoeff checksum validation
    2. Detection across all 6 categories on `SAMPLE_NOISY_DATA` without overlaps
    3. Partial mask formatting
    4. Consistent pseudonymization across repeated occurrences and formats
    5. Individual category toggles
    6. `91` + 10-digit Indian mobile disambiguation vs. Aadhaar
    7. Zero PII detections on non-Luhn 16-digit hyphenated numbers across all categories
- **TypeScript & Production Build (`tsc -b && vite build`):**
  - Passed cleanly with zero TypeScript or bundler errors (`dist/index.html`, `dist/assets/index-DGhlN1UU.css`, `dist/assets/index-DGmus013.js` generated in `3.36s`).

---

## 4. Enterprise Monochrome UI Redesign & Local 3D/WebGL Visuals

### Local 3D Guard Integration
- Downloaded `scene.splinecode` locally to `public/scene.splinecode` and wrapped `@splinetool/react-spline` in `src/components/ui/splite.tsx` (`SplineScene` with `Suspense` + error boundary) so the 3D Guard renders offline with zero external network calls.
- Added shadcn-style `Card` (`src/components/ui/card.tsx`), `cn` helper (`src/lib/utils.ts`), and `@/*` path aliases in `vite.config.ts` and `tsconfig.app.json`.

### Official Monochrome Layout & White Action Controls
- Rebuilt the top-to-bottom dashboard layout without modifying `src/lib/piiEngine.ts` or `src/lib/piiEngine.test.ts`:
  1. **Hero Box (`src/components/HeroBanner.tsx`):** Single card pairing the `100% Client-Side` badge, light/dark toggle, **PII Shield** heading, concise subtitle, and crisp white **Load Sample Data** / outlined **Clear** buttons on the left with the local 3D Guard scene on the right.
  2. **Structured Control Panel (`src/components/ControlToolbar.tsx`):** Stacked card containing **Row 1 — Mode** segmented toggle (crisp `#FFFFFF` active tab with `#09090B` text), **Row 2 — Detectors** monochrome chips with status dots and live counts, and **Row 3 — File Upload** drag-and-drop `.txt` / `.csv` bar.
  3. **Audit & Export Bar (`src/components/AuditSummaryBar.tsx`):** Horizontal summary bar displaying live entity counts and category totals alongside **Copy** and crisp white **Download Sanitized File** buttons.
  4. **Editor & Side-by-Side Diff (`src/components/DiffWorkspace.tsx`, `src/lib/categoryStyles.ts`):** Full-width Raw Input Editor above the 2-column **Original (Highlighted)** and **Sanitized Output** panes with soft, readable highlight tints and `Inter` / `JetBrains Mono` font stacks.

### Animated WebGL Simplex-Noise Backdrop & Translucent Glassmorphism
- Created `src/components/LivingGradientBg.tsx`: a lightweight raw WebGL `<canvas>` fixed behind the viewport (`fixed inset-0 -z-10 pointer-events-none`) running a custom GLSL 2D simplex-noise shader in a deep obsidian and emerald palette (`#020403`, `#042416`, `#188a52`, `#22c55e`) with a breathing vignette, subtle film grain, and `prefers-reduced-motion` support.
- Updated `src/App.tsx`, `src/index.css`, and all surface cards to translucent dark glass (`bg-black/20`, `backdrop-blur-sm`, `border-white/10`) with high-contrast `text-zinc-100` readability while preserving pure `#FFFFFF` primary buttons.
- Removed unused legacy UI files and added `.gitignore` and `README.md` for GitHub readiness.
