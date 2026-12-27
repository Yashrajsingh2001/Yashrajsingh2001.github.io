# Handoff: Wedding Invite Site (hidden path on portfolio)

## 1. Context & Metadata

- **Reference**: User chat, 2026-12-27. Detailed "Luxury Indian Wedding Invitation Website" prompt (10 sections).
- **Current Status**: In Progress (built, awaiting user validation)
- **Last Updated**: 2026-12-27 23:30 IST
- **Objective**: Temporarily host a wedding invitation site for Yashraj Singh Boparai & Vaishnavi Lal inside this portfolio repo at a secret, random, unlisted path. Luxury Indian botanical aesthetic, mobile-first, all sections functional.

## 2. Technical Scope & Affected Files

- **Secret path**: `src/1dg3hgqvmeocbtctsun8h97siy-wedding/` → `https://ysb.is-a.dev/1dg3hgqvmeocbtctsun8h97siy-wedding/`
- **Security note**: Obscurity only. Repo is public, so path is visible in source/commits. Page has `noindex`. No link from portfolio. No `robots.txt` entry (would leak path).
- **Guardrails from `AGENTS.md`**: pure static, zero build step, everything in `src/`, favicon `<link>` present (`../assets/favicon.svg`), `app.css`/`CNAME`/`.nojekyll` untouched.
- **Stack adaptation**: Prompt asked Next.js/Framer Motion. Repo is static HTML → vanilla HTML/CSS/JS, procedural SVG art, IntersectionObserver + CSS animation.
- **Files** (all under the secret folder):
  - `index.html` — 10 sections
  - `wedding.css` — tokens, layout, animations, reduced-motion
  - `js/config.js` — ALL wedding data (names, dates, events, venue, photos, backends)
  - `js/art.js` — procedural watercolour peonies/roses/foliage, Ganesha on lotus, garland, monogram, palace, event art
  - `js/app.js` — bindings, countdown, album, event tabs, petals, calendar, maps, wishes, uploads, share/copy
- **Backend adaptation** (GitHub Pages has no server): wishes → Formspree/Web3Forms `wishes.endpoint`; photo upload + album → Cloudinary unsigned preset (`upload.cloudName`, `upload.uploadPreset`, tag list JSON). If unset UI says "requires configuration" and is disabled.
- **Placeholders**: date 20 Oct 2027 10:00 IST (Wed), Ahmedabad, events: Sagan 18 Oct, Haldi 19 Oct 11:00, Mehndi 19 Oct 16:00, Shubh Vivah/Anand Karaj 20 Oct 10:00. Venue TBD. `isTentative: true` shows "to be confirmed" note.
- **Content note**: Ganesha opening per user prompt; Anand Karaj panel carries Ik Onkar (ੴ).

## 3. Implementation Plan & Progress

- [x] Read AGENTS.md, scan repo, random slug, handoff
- [x] config.js, art.js, index.html, wedding.css, app.js
- [x] Visual QA at 390px and 1280px (agent-browser): opening, couple, album, card, events (all 4), countdown, wishes, photos, venue, finale
- [x] Fixes: card floral clipping, Ik Onkar overlap, palace filter, tab scroll, Sagan art, card bottom padding
- [x] User validation (looks good, 2026-12-27)
- [x] Branch `feat/wedding-invite`, commits via ysb-commit, PR to main via ysb-pr

### Pending TODOs

- [ ] **Photos** (user will share later): add to `src/<slug>/photos/`: `pre-wedding-1.jpg` to `pre-wedding-4.jpg`, `closing.jpg`; optional venue photo (`venue.photo` in config). Optimise (JPG/WebP, ~1600px wide max) before committing.
- [ ] **RSVP** (new, not built): easy free solution TBD. Candidate: Google Form or Google Sheet via Apps Script web app (POST from page) so responses land in a sheet. Fields: name, attending (yes/no per event), guest count, dietary note, phone. Add `rsvp` section + `rsvp.endpoint` in `config.js`. Decide approach with user.
- [ ] **Guest wishes backend**: set `wishes.endpoint` (Formspree/Web3Forms) or reuse the same Google Sheet/Apps Script as RSVP. Optionally show approved wishes.
- [ ] **Guest photo album backend**: Cloudinary `upload.cloudName` + `upload.uploadPreset` (unsigned, tag `wedding-album`), enable resource list. Alternative if Cloudinary unwanted: Google Drive/Photos shared album link button.
- [ ] **Finalise details** in `js/config.js` when decided: venue name/address/maps query, exact times, per-event venues, family names, contact, `isTentative: false`.
- [ ] **Verify live**: Google Maps embed, calendar links, share/copy, on real phone after deploy.
- [ ] **Optional polish**: venue photo vs palace art, OG preview image (`og:image`), real Gurmukhi/Punjabi text if desired, remove Ganesha opening if the Sikh ceremony should lead (config-level decision).
- [ ] **After wedding / when no longer needed**: delete `src/<slug>/` (path stays in git history; public repo).

## 4. Work Completed & Code Changes

- Created: `handoff/wedding-invite-site.md`, and the 5 files above.
- No existing portfolio file modified.

## 5. Suggested Skills for Next Session

- `agent-browser` — screenshots / interaction QA

## 6. Next Steps

1. User tests locally: `npm run serve` → `http://127.0.0.1:8765/1dg3hgqvmeocbtctsun8h97siy-wedding/`
2. Add photos to `src/<slug>/photos/`, update `config.js` as dates/venue are fixed.
3. Set backend keys (wishes, upload).
4. Merge PR to deploy (workflow runs on `src/**` changes).

## 7. Verification

- **Test Command**: `npm run serve`
- **Status**: Visual QA done in headless browser, no console errors. Map iframe, upload, wishes untested live (need keys/network).
