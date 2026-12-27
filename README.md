# PowerPulse BD v2.0 ⚡

**Bangladesh electricity planning, IPS survival, 100% net-metering solar ROI, and B2B Solar EPC proposal SaaS.**

PowerPulse BD combines free, login-free household energy tools with a multi-tenant B2B proposal workflow built for Bangladeshi solar EPC firms and IPS dealers. The Stage-1 academic vanilla HTML/CSS/JS prototype is preserved under `legacy/` (git tag: `v1-legacy`).

---

## Key Features (MVP)

- **Signature Interactive Energy Flow Simulator (`/`):** Midnight-navy (`#08162E`) animated SVG topology connecting Grid, Rooftop Solar, 12V 120Ah Battery/IPS, and Appliances. Toggle **Simulate Grid Cut** and shed loads live using the verified `sol_1` hardware profile (`303 W → 2h 31m`, uncheck Laptop `65 W` → `238 W → 3h 12m`).
- **BERC LT-A Bill Simulator (`/bill-calculator`):** Late-2026 versioned tariff slabs (`৳4.63` lifeline `0–50 kWh`, `৳5.26`–`৳17.35`), `৳42/kW` demand charge, `0.5%` prepaid rebate, `5%` postpaid late surcharge, slab-cliff warning, and Recharts charge-per-slab visualization.
- **IPS Survival & Load-Shedding Optimizer (`/ips-planner`):** Lead-Acid (`50%` DoD), Tubular (`70%`), and LiFePO4 (`85%`) presets; AC (`81 W` effective) vs BLDC (`28 W`) fan comparison; exact disconnect suggestions to meet target backup hours.
- **100% Net-Metering Solar ROI Planner (`/solar-roi`):** All **64 Bangladesh districts** across 8 divisions with seasonal irradiance (`dry`, `monsoon`, `winter`), updated 100% sanctioned-load cap, single-phase eligibility, and 10-year cumulative cashflow bands.
- **B2B Solar EPC Proposal Studio (`/proposals/new`):** Equipment BOM editor, margin/discount/VAT math, always-light print-ready bilingual PDF export (`EN` / `BN`), and 1-tap WhatsApp summary share.
- **Community Outage Feed (`/outages`):** Rate-limited, PII-stripped anonymous reporting across all 64 districts (rejects future dates, excludes dismissed/resolved/expired rows from active stats). Full 64-district GeoJSON radar launches in Phase 2 once utility feeds are integrated.

---

## Architecture

- **Framework:** Next.js 15 App Router, React 19, strict TypeScript (`noUncheckedIndexedAccess`), Tailwind CSS v4
- **Domain Engine (`src/domain/`):** Zero-dependency, framework-agnostic TypeScript + Zod math (`tariffs`, `solar`, `districts`, `outages`, `proposals`) verified by **40 Vitest tests**
- **Database (`src/server/db/`):** Neon Serverless PostgreSQL + Drizzle ORM multi-tenant schema (`organizations`, `memberships`, `tariff_schedules`, `districts`, `equipment_catalog`, `customers`, `proposals`, `outage_reports`, `outage_votes`, `audit_logs`)
- **Security:** Strict security headers (`next.config.ts`), bounded sliding-window rate limiter with optional Upstash Redis (`src/server/security/rate-limit.ts`), zero hardcoded secrets, zero `localStorage` auth tokens, print-light PDF invariant, and `prefers-reduced-motion` support
- **Design System:** Light-first (`#F6F8FC` / `#FFFFFF`) with `#08162E` hero band + Dark toggle; `Manrope` / `Inter` / `JetBrains Mono` / `Noto Sans Bengali` via `next/font/google`; all 21 color pairs verified WCAG AA/AAA (`5.02:1`–`17.68:1`)

---

## API Endpoints (`/api/v1`)

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/api/v1/health` | Service status, version, active tariff version |
| `GET` | `/api/v1/tariffs` | Active versioned BERC LT-A tariff schedule |
| `POST` | `/api/v1/calculate/bill` | Zod-validated LT-A bill & slab-cliff calculation |
| `POST` | `/api/v1/calculate/solar` | Zod-validated IPS backup & 100% net-metering ROI |
| `GET` | `/api/v1/outages` | Active anonymized outage summary (Postgres or demo fallback) |
| `POST` | `/api/v1/outages` | Rate-limited, Zod-validated outage submission |

---

## Local Development

```bash
# Node 22 recommended
cp .env.example .env.local   # Optional: app works cleanly in demo mode without DATABASE_URL
npm install
npm run dev
```

### Verification Commands

```bash
npm run typecheck
npm test
npm run build
```

---

## Roadmap / Phase 2 (Shipped)

- **Secure Session Auth (`/login`, `/register`):** Async `crypto.scrypt` + SHA-256 hashed `pp_session` `HttpOnly` cookies (zero `localStorage` tokens, fail-closed `503` without `DATABASE_URL`)
- **Multi-Tenant B2B EPC Workspace (`/dashboard`, `/customers`, `/catalog`, `/q/[slug]`):** Organization-isolated customers, SKU pricebook, server-computed proposal totals, and unguessable client-safe public share links (cost/margin strictly stripped)
- **64-District Coordinate Outage Radar (`/outages`):** Equirectangular lat/lng projection of all 64 real districts (Rangpur NW, Sylhet NE — fixing the legacy `bd-grid-map.svg` swap)
- **SREDA SID & 100% Net-Metering Readiness Checklist (`/sreda-checklist`):** Interactive bilingual compliance tracker with printable packet
- **Idempotent DB Seed (`src/server/db/seed.ts`):** Seeds versioned `LT-A-2026-late`, all 64 districts, and 8 default platform SKUs with zero hardcoded user credentials

### Upcoming (Phase 3)

- Live Neon PostgreSQL provisioning (`DATABASE_URL` + `npm run db:push`)
- bKash / Nagad / SSLCommerz deposit links inside proposals
- Official DPDC / DESCO / NESCO / BPDB notice ingestion + consensus outage voting
