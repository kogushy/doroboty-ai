# dorobotyai restyle

Branch `styl/dorobotyai`, 2026-12-31.

## Intent

The owner asked to replace the Poster People look with the `dorobotyai` style (skill `dorobotyai-styl`,
source of truth `moodboardy/dorobotyai/listing.html`). This overrides the design-system rule in
`AGENTS.md` / `CLAUDE.md` for this branch; those files are unchanged.

## Acceptance

- Archivo (self-hosted), cinnabar accent, dark header, hero and footer, light content.
- Text logo, sinking buttons, white job cards, pin-wall hero on home and listing, no people illustration.
- Routes, data, roles and local persistence unchanged; no external requests.
- No horizontal scroll on a 375 px screen.

## Verification

- Passed: typecheck, lint, unit tests (27), build.
- Failing on this Windows checkout: `design-system:check` and `verify:packet` (they compare file hashes
  or contents; CRLF line endings from `core.autocrlf` are the likely cause, not confirmed).
  `format:check` flags files across the repository; the changed files pass with `--end-of-line auto`.
- Not run: browser tests (Playwright Chromium is not installed). `tests/e2e/prototype.spec.ts` still
  asserts Poster People colors and sizes and is expected to fail until updated.

## Left out

- Candidate and employer workspace screens only inherit the tokens; they have no dedicated layout.
- No featured card: the data has no featured flag.

## Second pass: list like `listing.html`

- Filter panel, cards, hero search, tabs, view switch, employer banner and empty state follow the listing.
- Behavior change: multiple choice in filter groups, city picker (the hero select stays) and a salary range.
- Not carried over, no data for it: featured card, skill tags and skill filter, "Kafelki / Wiersze", loader.

## Third pass

- Original search bar layout restored; header spacing and "Zaloguj się" label; button, link, tab, switch and checkbox states copied from the listing.
- Removed the generic pink hover in `interactions.css`.
