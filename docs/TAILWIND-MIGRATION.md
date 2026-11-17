# Tailwind migration

The portfolio uses Tailwind CSS v4 for component presentation. Existing content, section order, responsive geometry, appearance preferences, music, terminal commands/game, certificate interactions, and legacy redirects are retained.

## Structure

- `src/styles/globals.css` is the only application stylesheet: Tailwind import, `@theme inline` token registrations, inclusive responsive variants, color-scheme values, and shared HTML/accessibility foundations.
- `src/lib/styles.ts` contains reusable literal utility compositions. Components use complete literal utilities, including conditional project-preview colors.
- Semantic classes remain as unstyled interaction and QA hooks. No CSS Modules, component selectors, `@apply` wrappers, separate terminal stylesheet, or separate theme stylesheet remain.
- Tailwind scans `src/`, not old build artifacts or ignored QA output.
- `narrow`, `tablet`, and `mobile` preserve the existing inclusive 1100px, 960px, and 700px breakpoints.

## Executed checks

- `npm run lint`: passed.
- `PORTFOLIO_DIST_DIR=.next-redesign npm run build`: initial Turbopack build passed compilation, TypeScript, and all 12 static pages. A final Turbopack rebuild stalled at compilation and was stopped; `PORTFOLIO_DIST_DIR=.next-redesign npm run build -- --webpack` passed for the final tree. The canonical preview serves that final webpack build. The reason for the Turbopack stall was not established. Geometry comparison, final routes/content, appearance/Axe/audio, terminal, all-certificate checks, and source audit were rerun successfully against the final webpack server.
- Source audit: 29 source files, one application stylesheet, no legacy CSS imports or component CSS selectors.
- Before/after DOM comparison: matching element counts, typography, colors, and geometry (within 1px) at 11 viewport sizes in both themes: 1440×900, 1100×900, 1024×768, 961×720, 960×720, 768×1024, 701×844, 700×844, 390×844, 320×640, 667×375. External contribution artwork was aborted consistently for this comparison to avoid network-timing differences; other local images were decoded before measurement.
- Responsive navigation and Axe WCAG 2/2.1 A/AA checks: passed at nine desktop/mobile/landscape sizes. Both themes passed page, menu, and terminal Axe checks at four sizes, with no tagged violations. Automated checks do not establish complete accessibility conformance.
- Compact appearance/sound controls: eight sizes in both themes, correct row/icon dimensions and bounds.
- Terminal: all advertised commands, bare aliases, unknown-command rejection, history/draft restoration, clearing, game/win/replay, focus trap/restoration, Escape and exit passed at 1440px, 390px, and 320px.
- All five certificates: decoded previews, valid PDF signatures, keyboard access, paper bounds at four sizes; tilt/reset and reduced motion passed.
- Hero alignment: ten widths from 320px to 1440px. Canvas interactions: desktop, touch, DPR, responsive resize, print, and reduced-motion checks passed.
- Theme persistence, cross-tab/System preference, blocked storage, pre-application-script paint, real audio play/pause/keyboard resume, and volume 0.65 passed.
- Final route/content checks: seven sizes verified section order, four projects, 24 logos, five certificates, tooltip/disclosure behavior, side-by-side mobile dates, CSS response MIME types, resume PDF signature, and no horizontal overflow. All four legacy project redirects and desktop/mobile 404 styling passed.

Evidence and repeatable browser probes are in ignored `.qa/` under the repository root, including `tailwind-migration.cjs`, `tailwind-baseline.json`, `tailwind-results.json`, `tailwind-coverage.cjs`, `tailwind-final.cjs`, and `tailwind-final-results.json`. Browser tooling is external to the application dependencies. The current preview is `http://localhost:3000` using `.next-redesign` production output.

## Limits

Screenshot analysis returned “image unavailable”; visual pixel critique is not claimed. Coverage is from real Chromium DOM/computed-style, interaction, asset, and automated accessibility checks. The error boundary compiles and passes lint but was not deliberately fault-injected. No deployment or commit was made.
