@AGENTS.md

# MACO Impact Map

A web map of Malaysia with a marker for every school and organization that MACO has donated PCs to.

## Stack

- Next.js (App Router), React, TypeScript
- Tailwind CSS v4, configured in `src/app/globals.css` (there is no `tailwind.config`)
- MapLibre GL, currently showing the demo globe

Planned, not added yet. Check `package.json` and the code before assuming any of these exist:

- OpenStreetMap-based map style
- Malaysia GeoJSON
- Donation markers
- shadcn/ui

## Commands

Use `bun`, not npm, yarn or pnpm.

- `bun dev`: start the dev server at http://localhost:3000
- `bun run build`: production build (not `bun build`, which runs Bun's own bundler)
- `bun run lint` and `bun run typecheck`: run both after making changes

## Conventions

- Indent with 4 spaces.
- Prefer immutable code. Use `const` and avoid `let`.
- Prefer functional forms over `let` + reassignment and imperative `while`/index loops:
    - Collect callback output into a `const` array and derive results from it functionally.
    - Replace counter loops with `Array.from(...).find(...)`, `map`, `filter`, `reduce`, etc.
- Import from `src/` with the `@/` alias.
- Keep pages and layouts as server components. Add `"use client"` only to the components that need it.

## UI components

- Where a UI component is needed, use a shadcn/ui component instead of building one from scratch.
- Add shadcn components only when they are needed, one at a time. Plain markup with Tailwind is fine for simple layout.

## MapLibre

- The map lives in `src/app/map.tsx` and must stay a client component.
- Keep the `setWorkerUrl` call and the `maplibre-gl.css` import. The map breaks without them.
- The map container needs an explicit height.
- Create the map inside `useEffect` and clean it up with `map.remove()`.
- Write coordinates as `[latitude, longitude]` in our own data and code.
- MapLibre and GeoJSON require `[longitude, latitude]`. Swap the order only at the point where coordinates are passed to MapLibre or written as GeoJSON, and never reorder coordinates inside GeoJSON files.
