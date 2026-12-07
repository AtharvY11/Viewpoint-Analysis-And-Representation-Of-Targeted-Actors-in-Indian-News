# VARTA | वार्ता
### Entity-Centric Opinion Analysis for Indian-Language News (English & Hindi)

> **VARTA** ("news / public communication") is a production-grade editorial and research application engineered to extract structured 5-tuple stakeholder framing from news documents in **English** and **Hindi**.

---

## 1. The 5-Tuple Formulation & Governing Rules

For every identified stakeholder in a news passage, VARTA extracts:

| # | Field | Description | Rule / Value Space |
|---|---|---|---|
| 1 | `target_entity` | Primary actor, organization, or public figure | String (required, trimmed) |
| 2 | `opinion_by_target_entity` | Direct quote, claim, or stance uttered *by* entity | String (empty `""` if absent; never `null`) |
| 3 | `opinion_on_target_entity` | Evaluative framing expressed *towards* entity | String (empty `""` if absent; never `null`) |
| 4 | `polarity_towards_target_entity` | Framing direction stance | `"Positive"` \| `"Negative"` \| `"Factual"` \| `null` |
| 5 | `intensity` | Strength / rhetorical weight of opinion | `"High"` (3) \| `"Medium"` (2) \| `"Low"` (1) \| `null` |

### Critical Validation Invariants (§1 Rules)
- **Null Invariant**: If `opinion_on_target_entity == ""` $\rightarrow$ `polarity_towards_target_entity` **AND** `intensity` **MUST** both be `null`.
- **String Non-Nullity**: `opinion_by_target_entity` and `opinion_on_target_entity` must always be strings (never `null`).
- **Intensity Mapping**: Calibrated ordinal scale: Low = 1, Medium = 2, High = 3.

---

## 2. Supported Languages & Linguistic Guardrails

- **Active Languages**: **English** (Latin script) and **Hindi** (Devanagari script U+0900–097F).
- **Unsupported Script Blocker**: If more than 20% of characters are Bengali (U+0980–09FF), Tamil (U+0B80–0BFF), or Telugu (U+0C00–0C7F), analysis is blocked and the UI displays:
  > *"VARTA currently supports English and Hindi. Support for other Indian languages is planned."*
- **Hinglish Guidance**: Romanised Hindi in Latin script is detected and prompts: *"Hindi works best in Devanagari script."*
- **Mixed-Script Support**: Passages with mixed Hindi and English are supported with a notice banner.
- **NFC Normalization**: All text and span highlighting uses Unicode NFC normalization to match Devanagari conjuncts, matras, and punctuation (`।`).

---

## 3. Design System & Polarity Encoding

- **Palette Tokens**:
  - `--paper`: `#E8E9DF` (Soft White — primary page background)
  - `--sage`: `#A9B887` (Sage Green — fills, highlights, secondary buttons)
  - `--olive`: `#2E3D28` (Deep Olive — text, primary buttons, borders, rules)
  - Derived Tints: `olive-80/60/40/20/10`, `sage-60/30`, `paper-dark: #DADBCF`.
  - Dark Mode: Inverted theme utilizing Deep Olive as background and Soft White as text.
- **Accessible Polarity Encoding** (WCAG 2.2 AA — color is never the only signal):
  - **Positive**: Sage fill, ▲ icon, solid pattern.
  - **Negative**: Deep Olive fill, ▼ icon, diagonal-hatch pattern.
  - **Factual**: Olive-20 fill, ● icon, dotted pattern.
  - **Null / None**: Soft Paper fill, — icon, neutral outline.
- **Typography**:
  - Headings: *Fraunces* (high-contrast editorial serif).
  - UI / Body: *Inter*.
  - Hindi script: *Noto Sans Devanagari* with full matra and conjunct rendering.
- **Entity Lens**:
  - Hovering or focusing any stakeholder card or highlighted span instantly dims all unrelated elements to 25% opacity for spotlighted inspection.

---

## 4. Getting Started

### Prerequisites
- Node.js ≥ 18 (tested on v22.15.0)
- npm ≥ 9

### Installation
```bash
git clone <repo-url>
cd VARTA
npm install
```

### Development Server
```bash
npm run dev
```
The app will be available at `http://localhost:5173`.

### Running Unit Tests
```bash
npm run test
```
Executes Vitest covering tuple validation, metrics (NSI, coverage, intensity), Hindi NFC span matching, and Unicode script detection.

### Production Build
```bash
npm run build
```

---

## 5. Connecting to Google Colab Model Server

When running the PyTorch/RoBERTa backend on Google Colab with an `ngrok` tunnel:

1. In your Google Colab notebook, run the FastAPI server with `ngrok` (e.g. `varta_fastapi_colab.py`).
2. Copy the generated public URL (e.g. `https://xxxx-xx-xx-xx.ngrok-free.app`).
3. Open VARTA in your browser and navigate to **Settings** (`/settings`).
4. In the **Developer & Model Server Configuration** section:
   - Toggle **Mock Adapter Mode** to **OFF**.
   - Paste your Colab tunnel URL into **Backend Base URL**.
   - Optional: Enter your API key if configured.
   - Click **Test Connection (GET /health)**.
5. Once verified (green badge with latency and GPU device info), click **Save Preferences**.
6. Alternatively, add the URL directly to `.env`:
   ```env
   VITE_API_BASE_URL=https://xxxx-xx-xx-xx.ngrok-free.app
   VITE_API_KEY=your_optional_secret_key
   ```
   All requests automatically attach `ngrok-skip-browser-warning: 1` to bypass the ngrok landing page.

---

## 6. Project Structure

```
/
├── public/                     # Brand vector SVGs
│   ├── logo-mark.svg           # Hand-authored logo mark with 5-tuple nodes
│   ├── logo-full.svg           # Full logo with Fraunces serif wordmark
│   ├── logo-mono.svg           # Single-color monochrome logo
│   └── favicon.svg             # SVG favicon
├── src/
│   ├── api/                    # API client layer (MockAdapter & HttpAdapter)
│   ├── auth/                   # Auth provider, HIBP check, IdleTimer, RouteGuard
│   ├── components/
│   │   ├── charts/             # Recharts & SVG charts (Donut, Bars, Heat-Matrix, Ribbon, Stance)
│   │   ├── home/               # HomeLiveExample with Entity Lens
│   │   ├── layout/             # Navbar, Footer, Mobile Drawer
│   │   ├── logo/               # Animated <Logo /> component
│   │   └── ui/                 # PolarityBadge, IntensityMeter
│   ├── fixtures/               # Curated English & Hindi augmented fixtures
│   ├── i18n/                   # English (en.json) & Hindi (hi.json) translations
│   ├── lib/                    # Pure tested functions (validation, metrics, spans, script)
│   ├── pages/                  # Home, Login, Register, Analyze, Results, Statistics, History, Profile, Settings
│   ├── store/                  # Zustand stores (theme, auth, Entity Lens)
│   ├── test/                   # Vitest unit test suites
│   ├── types/                  # Core TypeScript interfaces
│   ├── App.tsx                 # Router & provider setup
│   ├── index.css               # Design tokens, polarity patterns, and editorial CSS
│   └── main.tsx                # Mount point
├── supabase/
│   └── migrations/             # Postgres SQL migrations with Row Level Security (RLS)
├── scripts/                    # Playwright verification and automation scripts
├── SECURITY.md                 # Security architecture and vulnerability management
└── README.md                   # Documentation
```

---

## 7. License & Attribution

Designed for investigative newsrooms, media monitoring institutes, and computational linguistic researchers.
All rights reserved © 2026 VARTA Research Group.
