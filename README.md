# BIST Analysis Pro

Premium, single-page market intelligence experience for **Borsa Istanbul (BIST)** with bilingual (EN/TR) content, strategic analysis, and educational forecasting simulation.

## Highlights

- Sticky first-screen navigation with polished hero presentation
- Bilingual analysis content (English / Turkish)
- PESTEL-led narrative with SWOT support
- Interactive charts for historical performance, sector profile, and investor structure
- Multi-horizon forecasting simulation panel (1 hour to 1 month)

## Tech Stack

- React 19 + TypeScript + Vite
- Express + tRPC
- Vitest
- Drizzle ORM

## Getting Started

### 1) Install dependencies

```bash
corepack enable
pnpm install
```

### 2) Run in development

```bash
pnpm dev
```

### 3) Type-check, test, and build

```bash
pnpm check
pnpm test
pnpm build
```

### 4) Run production build

```bash
pnpm start
```

## Available Scripts

- `pnpm dev` – start dev server
- `pnpm build` – build client + server bundle
- `pnpm start` – run production server
- `pnpm check` – run TypeScript checks
- `pnpm test` – run Vitest suite
- `pnpm format` – run Prettier
- `pnpm db:push` – generate and apply Drizzle migrations
