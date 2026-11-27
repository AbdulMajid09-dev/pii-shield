# PII Shield

A client-side Data Loss Prevention (DLP) redaction, masking, and deterministic pseudonymization workbench built with React, TypeScript, Tailwind CSS, and Vite.

## Privacy & Zero-Network Guarantee

**PII Shield runs 100% locally inside your browser.**

- **No backend server:** There is no server-side API, database, or cloud processing component.
- **Zero outbound requests:** All pattern detection, checksum validation, masking, `FileReader` parsing, clipboard copying, and `Blob` file downloads execute exclusively in client-side browser memory.
- **Self-contained assets:** Typography stacks, icons, the WebGL simplex-noise background shader, and the local `/scene.splinecode` 3D Guard asset are served locally with zero external CDN dependencies.

## Features

- **6 PII Detectors** with priority-ordered, non-overlapping matching:
  - **Email** — Standard email addresses
  - **Phone** — Indian (`+91`, 10-digit mobile), US, and international phone numbers
  - **IPv4 / IPv6** — Dotted-quad IPv4 and full/compressed IPv6 addresses
  - **Indian PAN** — Permanent Account Number (`AAAAA9999A`)
  - **Aadhaar** — 12-digit UIDAI Aadhaar format with boundary and Verhoeff disambiguation
  - **Credit Card** — 13–19 digit payment cards validated with the **Luhn** checksum algorithm
- **3 Redaction Modes**:
  - **Full Mask** — Replaces entities with category tokens (e.g., `[REDACTED:EMAIL]`, `[REDACTED:PAN]`)
  - **Partial Mask** — Preserves non-sensitive structural context (e.g., `aa***@f***.in`, `•••• •••• 7621`)
  - **Consistent Pseudonymization** — Maps repeated normalized identifiers to deterministic session tokens (e.g., `[EMAIL_01]`, `[PHONE_01]`)
- **Live Side-by-Side Diff View** — Synchronized scrolling between **Original (Highlighted)** on the left and **Sanitized Output** on the right, paired with a collapsible Raw Input Editor.
- **1-Click Sample Data & File I/O** — Load noisy mixed CSV/log sample data in one click, drag-and-drop or upload `.txt` / `.csv` files via the browser `FileReader` API, copy output, or export a sanitized `.txt` / `.csv` file.
- **Granular Controls & Audit Summary** — Toggle individual PII categories on/off and view live total/unique entity counts and per-category breakdowns.

## Tech Stack

- **Framework & Build:** Vite 7, React 19, TypeScript
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`), translucent glassmorphic surfaces (`bg-black/20`, `backdrop-blur-sm`)
- **Icons & 3D / WebGL:** `lucide-react`, custom raw WebGL GLSL simplex-noise background (`LivingGradientBg`), and local Spline 3D scene (`@splinetool/react-spline` + `/public/scene.splinecode`)
- **Testing:** Vitest

## Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Start the local development server
npm run dev

# 3. Run unit tests
npm run test

# 4. Type-check and build for production
npm run build
```
