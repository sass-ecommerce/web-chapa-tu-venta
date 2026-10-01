# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev           # Start development server
npm run build         # Production build
npm run start         # Start production server
npm run lint          # Run ESLint
npm run format        # Format with Prettier
npm run format:check  # Check formatting with Prettier
```

No test runner is configured in this project.

## Architecture

This is a **Next.js 16 (App Router)** web for "Chapa Tu Venta", built with React 19, TypeScript, and Tailwind CSS v4.

### Directory Structure

- `app/` — Next.js App Router pages and layouts; `globals.css` holds all design tokens
- `components/ui/` — shadcn/ui component library (Button, Card, Input, Select, Combobox, Field, etc.)
- `components/providers/` — client providers (e.g. `QueryProvider` for TanStack Query)
- `components/shared/` — reusable components shared across features
- `components/<feature>/` — feature-specific components (one folder per feature)
- `lib/api/` — server-side API utilities (upstream calls to the backend)
- `lib/adapters/` — map API responses to UI models
- `lib/config/` — app configuration and feature flags
- `lib/mocks/` — mock/placeholder data (`mock-*.ts`)
- `lib/stores/` — Zustand stores
- `lib/validations/` — Zod schemas
- `lib/utils/utils.ts` — `cn()` utility (clsx + tailwind-merge)

### Component Patterns

All UI components follow consistent conventions:

- **CVA (class-variance-authority)** for variant management (size/style variants)
- **`data-slot` attributes** on DOM elements for styling hooks (e.g., `data-slot="button"`)
- **Radix UI `Slot`** for polymorphic composition (`asChild` prop)
- **`cn()` utility** (`@/lib/utils/utils`) for all Tailwind class merging
- **Compound component pattern** (e.g., `Card`, `CardHeader`, `CardContent`, `CardFooter`)
- **`"use client"` directive** on interactive components

### Styling

- Tailwind CSS v4 via `@import "tailwindcss"` in `app/globals.css`
- All design tokens (colors, radius, brand tokens, fonts) defined as CSS custom properties in `globals.css`
- Fonts: `font-body` (DM Sans) and `font-display` (Playfair Display), loaded in `app/layout.tsx`
- Dark mode supported via a custom Tailwind variant
- `@base-ui/react` v1 and `radix-ui` v1 used as headless primitive layers
- Prettier with `prettier-plugin-tailwindcss` sorts Tailwind classes

### shadcn/ui Configuration

`components.json` — style: `radix-nova`, icon library: `lucide`, base color: `neutral`, CSS variables enabled. Add new shadcn components with:

```bash
npx shadcn@latest add <component-name>
```

### Data Fetching

- Prefer **Server Components** for data fetching; upstream calls live in `lib/api/`
- Use **TanStack Query** (`@tanstack/react-query`) for client-side fetching (infinite scroll, mutations, etc.)
- Map API responses through `lib/adapters/` before they reach components

### Forms & Validation

- Use **TanStack Form** (`@tanstack/react-form`) for forms
- Validation schemas with **Zod** live in `lib/validations/`

### State Management

**Always use Zustand** for any shared or cross-component state — never `useState` for state that needs to be accessed by more than one component, and never React Context for application state.

- All stores live in `lib/stores/`
- Each store must be typed with TypeScript interfaces
- Prefer slices for large stores (split by domain)

```tsx
// ✅ Correct — shared state in a Zustand store
import { useExampleStore } from "@/lib/stores/example-store";
const { items, addItem } = useExampleStore();

// ❌ Wrong — lifting state via props or Context for cross-component state
const [items, setItems] = useState([]);
```

### Mock data

- **No hardcoded mock data in pages or layouts** — mock/placeholder data belongs in `lib/mocks/mock-*.ts` files.

### Path Aliases

`@/*` maps to the repository root (configured in `tsconfig.json`).

## Git conventions

Commits follow **Conventional Commits** with a scope: `feat(scope): ...`, `fix(scope): ...`, `refactor(scope): ...`, `chore(scope): ...`.
