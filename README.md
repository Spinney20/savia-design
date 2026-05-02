# Savia Design Bundle

Workplace Health & Safety (SSM) management app. Three runtimes share a UX surface.

## Layout

- `desktop/` - Electron + Vite + React + Tailwind (admin/manager surface)
- `mobile/`  - React Native + Expo + NativeWind (field inspector surface)
- `api-context/` - read-only context only:
  - `schema/`  - Drizzle entities = the domain model (employees, sites, inspections, issues, trainings, ...)
  - `routes/`  - NestJS controllers = endpoint catalog (what operations exist)
  - `dtos/`    - request/response shapes where defined explicitly
  - `app.module.ts` - module wiring overview

## Audience

- Desktop = HR/admin/manager. Long sessions, dense data, tables, filters, dashboards.
- Mobile  = inspector on the field. Gloves, bright sunlight, one-handed, short sessions.
  Quick capture (photo, checklist, signature), offline-tolerant flows.

Tone: serious, professional, regulatory. Not playful.

## Hard constraints (do NOT change)

1. Routing / navigation structure (paths, tabs, modals).
2. Component names and prop signatures (would break call sites).
3. Business logic, hooks, queries, role/permission guards.
4. API contracts in `api-context/` - that is reference, never redesigned.

## Free to change

- Design tokens: color, typography scale, spacing, radius, shadow, motion.
- Component variants (button, card, input, badge, table row, empty/loading/error states).
- Visual hierarchy, density, iconography.
- Cross-platform parity between desktop and mobile (same vocabulary, different ergonomics).

## Where the design tokens live

- Desktop: `desktop/tailwind.config.ts` - colors, fonts, shadows, keyframes, animations.
- Mobile : `mobile/src/theme/{colors,shadows,spacing,typography}.ts` - parallel system consumed in TS.
- Mobile `global.css` only contains the three Tailwind directives.

## Suggested deliverable order

1. **Audit** - what is inconsistent today (across both apps).
2. **Token system** - colors, typography, spacing, components atomic set.
3. **Hi-fi pilot** on 5 representative screens per platform: list, detail, form, dashboard, empty/error.
4. Apply the system to the rest of the screens, no further intermediate mockups needed.
