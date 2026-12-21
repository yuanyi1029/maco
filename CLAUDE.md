@AGENTS.md

# MACO Impact Map

A web map of Malaysia with a marker for every school and organization that MACO has donated PCs to. Visitors can pick a state from a dropdown to zoom to it.

## Stack

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS v4, configured in `src/app/globals.css` (there is no `tailwind.config`)
- shadcn/ui on Base UI (`base-nova` style, `lucide-react` icons). Components live in `src/components/ui/`, and `cn` comes from the `cn` package
- MapLibre GL 6 with the OpenFreeMap Positron style (OpenStreetMap data)
- `@react-pdf/renderer` for the PDF download
- Font: Inter, loaded in `src/app/layout.tsx` as `--font-inter`

## Project structure

- `src/app/page.tsx`: the page, holding the toolbar and the map. It loads the schools once and passes them down
- `src/app/map.tsx`: the MapLibre map
- `src/components/`: our own components, such as `school-search.tsx`, `state-select.tsx` and `pdf-download.tsx`
- `src/components/ui/`: shadcn components
- `src/lib/geojson.ts`: loads the schools for use outside the map
- `src/lib/map-layers.ts`: the map style and state layers, shared by the live map and the PDF
- `src/lib/map-image.ts`: makes the PDF's map picture with a hidden MapLibre map
- `src/lib/print-layout.ts`: lays out the printed page for the PDF and its preview
- `src/data/`: fixed data, such as `states.ts` (the dropdown options)
- `src/types/`: shared types, such as `state.ts` (`TState`)
- `public/data/`: GeoJSON files, loaded by URL (e.g. `/data/states.geojson`)
- `public/icons/marker.svg`: the pin icon, with its tip at the bottom edge

## Data

- `states.geojson`: state and Federal Territory boundaries from DOSM, with `state` (Malay name) and `code_state` (1 to 16)
- `country.geojson`: Malaysia's outline from DOSM. Only used to rebuild the mask
- `mask.geojson`: the world with Malaysia cut out, used to fade other countries
- `locations.geojson`: donation sites as points, with `id`, `name` and `code_state`
- `code_state` links `states.ts`, `states.geojson` and `locations.geojson`. Match on the code, never on names. In `states.ts`, `0` means the whole of Malaysia
- Don't edit coordinates or `properties` inside the GeoJSON files by hand

## Commands

Use `bun`, not npm, yarn or pnpm.

- `bun dev`: start the dev server at http://localhost:3000
- `bun run build`: production build (not `bun build`, which runs Bun's own bundler)
- `bun run lint` and `bun run typecheck`: run both after making changes
- `bunx --bun shadcn@latest add <component>`: add a shadcn component
- Rebuild the mask after changing `country.geojson`:
  `bunx mapshaper public/data/country.geojson -rectangle bbox=-180,-90,180,90 name=mask -erase country target=mask -o public/data/mask.geojson target=mask`

## Conventions

- Indent with 4 spaces.
- Prefer immutable code. Use `const` and avoid `let`.
- Prefer functional forms over `let` + reassignment and imperative `while`/index loops:
    - Collect callback output into a `const` array and derive results from it functionally.
    - Replace counter loops with `Array.from(...).find(...)`, `map`, `filter`, `reduce`, etc.
- Import from `src/` with the `@/` alias.
- Use `type`, not `interface`, and prefix type names with `T` (e.g. `TState`).
- Put shared types in `src/types/`, one file per subject, and import them with `import type`.
- Define a component's props type in the component's own file, directly above it, named `T<Component>Props` (e.g. `TMapProps`).
- Keep fixed data in `src/data/`, separate from its types.
- Add `"use client"` only to components that need it. Prefer keeping pages and layouts as server components.
- Comments go on their own line above the code they describe, and stay short.
- Commit messages follow Conventional Commits: `feat:` for user-facing changes, `fix:` for bug fixes, `chore:` for setup and tooling.

## UI components

- Where a UI component is needed, use a shadcn/ui component instead of building one from scratch.
- Add shadcn components only when they are needed, one at a time. Plain markup with Tailwind is fine for simple layout.
- Controls over the map are positioned `absolute`, 10px from the edge (`top-2.5 left-2.5`), with `z-10`, to match MapLibre's own controls.

## MapLibre

- The map lives in `src/app/map.tsx` and must stay a client component.
- Keep the `setWorkerUrl` call and the `maplibre-gl.css` import. The map breaks without them.
- The map container needs an explicit height (`h-dvh`).
- Create the map inside `useEffect` and clean it up with `map.remove()`. Add sources, layers and images inside `map.on("load", ...)`.
- Changes inside `useEffect` don't hot reload. Refresh the page to see them.
- Write coordinates as `[longitude, latitude]` everywhere: in our data, code and GeoJSON. Bounds are `[[west, south], [east, north]]`.
- Layer ids are `<source>-<kind>` (e.g. `states-fill`, `locations-dots`). Layers draw in the order they're added: mask, states fill, states border, then locations.
- The mask source needs `tolerance: 0`, or its 475 island holes break into stray lines when drawn.
- Locations show as dots below zoom 7 (`maxzoom`) and as pins from zoom 7 (`minzoom`). The dots' last `interpolate` stop and the pins' first stop must equal the switch zoom.
- Rotation and tilting are disabled. Keep `dragRotate`, `pitchWithRotate`, `touchPitch`, `maxPitch: 0` and both `disableRotation()` calls.
- The starting `center`, `zoom`, `minZoom` and `maxBounds` are tuned for a 1470 × 804 desktop screen. Zoom to states with `fitBounds` and the bounds in `states.ts`, not fixed zooms, so it works on any screen.

## PDF download

- The PDF is always one A4 page: a picture of the map, with the pins and text drawn on top as vectors.
- `createPrintLayout` in `src/lib/print-layout.ts` works out all positions, in points. `print-preview.tsx` (plain SVG) and `map-pdf.tsx` (react-pdf) only draw its result. Change both together so the preview matches the file.
- The picture shows only the selected state. Everything outside it is covered in white, and only place names inside it are drawn. The live map fades the surroundings instead.
- `createMapImage` in `src/lib/map-image.ts` must use the page's `view` and map size, or the pins won't line up with the picture.
- Load `map-pdf.tsx` with `import()` inside the download handler. Importing it normally adds react-pdf to the first page load.
- The PDF uses its built-in Helvetica, so it needs no font files. The preview uses the app's Inter.
- Keep the map credit on the page. The map data's licenses require it.
- The pins are drawn from `marker.svg`. `PIN` in `src/lib/print-layout.ts` holds its size and where its tip is, so update it if the icon's shape changes.
