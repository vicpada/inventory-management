---
name: vue-saas-redesign
description: Redesign a Vue 3 application's UI into a modern SaaS-style interface - replaces a top navigation bar with a collapsible left sidebar (icon rail on desktop, off-canvas drawer on mobile), introduces design tokens for consistent spacing/typography/color, and polishes cards, tables, forms and states to a professional standard. Use this skill whenever the user wants to modernize, restyle, refresh or "make professional" a Vue app or dashboard, move navigation into a sidebar, make it look like Linear/Stripe/Vercel-style SaaS, fix inconsistent spacing across pages, or overhaul an admin panel's layout - even if they only mention one piece (e.g. "turn the navbar into a sidebar" or "the spacing is all over the place").
---

# Vue SaaS Redesign

Turn a Vue 3 app with a top nav bar into a modern SaaS shell: left sidebar, slim top bar, tokenized spacing and color, polished components. The goal is a result a product designer would sign off on, delivered as a reviewable diff that changes how the app *looks*, not what it *does*.

The work has six phases. Do them in order: each depends on what the previous one learned. Reference material lives in:
- `references/shell-patterns.md`: adaptable code for tokens, the sidebar composable, sidebar/topbar components, and the layout grid. Read it before Phase 2.
- `references/polish-checklist.md`: the QA list for Phases 5 and 6.

## Phase 1: Recon (read before you change anything)

Redesigns go wrong when they're applied on top of an app you haven't understood: routes get dropped from the nav, a header widget disappears, an i18n key gets replaced with hardcoded English. Spend a few minutes mapping the app first.

Find and note:
1. **Project rules.** Read `CLAUDE.md` (root and `client/` or the frontend folder) and any `.claude/agents/*.md`. Follow what they say. Common ones: "delegate .vue changes to a specific subagent", "no emojis in UI", a named color palette, commenting conventions. If the project mandates a frontend subagent, hand it the implementation with this skill's path and your recon notes, rather than editing `.vue` files yourself.
2. **App shell.** Usually `src/App.vue`, sometimes `src/layouts/*.vue`. Identify the nav element and everything else in the header (logo/brand, user/profile menu, language switcher, notifications, global filter bars, search).
3. **Routes.** Read the router config (`src/router/index.*` or inline in `main.js`). Every user-facing route needs a sidebar entry, including ones the old nav forgot. List routes that exist as view files but aren't routed; mention them in your report but don't add routes unless asked.
4. **Styles.** Where global styles live (a non-scoped `<style>` in App.vue, `src/assets/*.css`, `src/styles/`). Note the existing brand/accent color and the current spacing values in use. A quick grep for `padding:` and `margin:` values shows how inconsistent things are.
5. **i18n.** If nav labels go through `t('...')` / `$t(...)`, the sidebar must keep using those exact keys. Never replace translated labels with literals.
6. **Package manager and build script.** You'll need `npm run build` (or equivalent) in Phase 6.

Write a short recon summary (a list is fine) before moving on. It anchors the rest of the work, and it's what you'll check against at the end.

## Phase 2: Design tokens

Consistent spacing comes from having one source of truth, not from eyeballing each page. Create a tokens stylesheet (e.g. `src/styles/tokens.css`) and import it once at the app entry (`main.js` / `main.ts`) before other styles. See `references/shell-patterns.md` §1 for a full starting file.

What it must define:
- **Spacing scale** on a 4px base: `--space-1` (4px) through `--space-12` (48px) or so. Everything in the shell and shared components uses these.
- **Type scale**: a small set (12/13/14/16/20/24/30) with weights and line-heights. SaaS UIs read best with a 14px body.
- **Radii** (`--radius-sm/md/lg`), **shadows** (`--shadow-sm/md/lg`, soft and low-opacity), **transitions** (`--ease`, `--duration`).
- **Color**: neutral surfaces, borders and text (a slate/zinc-style gray ramp reads as "professional SaaS"), plus the app's existing brand color kept as `--color-accent` (with hover/subtle variants). Keep the brand: users recognise their product by its accent color, and replacing it makes the redesign feel foreign. Semantic success/warning/danger/info colors map to whatever status colors the app already uses, slightly refined.
- **Layout**: `--sidebar-width` (~240px), `--sidebar-width-collapsed` (~64px), `--topbar-height` (~56px), `--content-max-width`.

If the project already has CSS variables, extend them rather than creating a parallel system.

## Phase 3: The shell

Build three pieces (code in `references/shell-patterns.md` §2–§5):

1. **`useSidebar` composable**: module-level reactive state so the sidebar, topbar and layout share it. `collapsed` is persisted to `localStorage` (wrapped in try/catch, since storage can throw in private mode or be unavailable during SSR). `mobileOpen` is not persisted, because a drawer that reopens on page load is jarring.
2. **`AppSidebar.vue`**:
   - Brand block at the top (reuse the existing logo/company-name text and i18n keys).
   - Nav items generated from a small array that mirrors the routes: `{ to, labelKey or label, icon }`. Use `router-link` and its `exact-active-class` / an exact check for `/`, otherwise "Overview" stays highlighted on every page. Add `aria-current="page"` on the active item (router-link does this by default; keep it).
   - **Icons**: inline SVG components or a small local icon map (stroke icons, 20px, `currentColor`). Don't add an icon package; it's a new dependency the user didn't ask for. Project rules like "no emojis" make emoji icons a non-starter anyway.
   - Collapse toggle at the bottom. When collapsed, labels hide, icons center, and each item gets a `title`/tooltip and keeps an accessible name (`aria-label` or visually-hidden text) so it's still usable.
   - Optional grouping (e.g. "Operations", "Finance", "Insights") if there are more than ~6 items. Group headings vanish when collapsed.
3. **`AppTopbar.vue`**: current page title on the left (derive it from the same nav array so it's translated), utility widgets on the right (language switcher, profile menu, anything else that lived in the old header), and the mobile menu button (visible only below the breakpoint).

Then turn the root component into a grid shell: sidebar column + main column (topbar, then any global filter bar, then `<router-view />`). Keep every modal, event handler and prop binding that App.vue had. Move them, don't drop them.

**Responsive behaviour.** At or above ~1024px the sidebar is a fixed column (full or collapsed). Below it, the sidebar is an off-canvas drawer:
- Opens from the topbar menu button; slides in over a semi-transparent overlay.
- Closes on overlay click, on `Escape`, and on route change (watch `route.fullPath`). Users expect navigating to dismiss the drawer.
- Locks body scroll while open, and ignores the persisted `collapsed` state (a mobile drawer is always full width).

Remove the old top-nav markup and its CSS once the shell works. Leaving dead `.top-nav` styles behind confuses the next person.

## Phase 4: Spacing and component pass

With tokens in place, bring shared styles onto them. Work through the global/shared styles first, since that's where one change fixes every page:
- Page header (title + subtitle + actions row), cards, stat/KPI cards, tables (header, row height, hover), badges, buttons, form inputs/selects, filter bars, empty/loading/error states.
- Replace raw px paddings/margins/gaps with `var(--space-*)`, raw hex colors with color tokens, ad-hoc radii/shadows with tokens.
- Aim for a clear rhythm: content padding `--space-8` on desktop (`--space-4` on mobile), `--space-6` between cards, `--space-4`–`--space-5` inside cards.

For per-view scoped styles, only touch values that visibly clash with the new rhythm (e.g. a page that adds its own 40px top margin, or hardcoded colors that now look off). Rewriting every view balloons the diff and risks regressions; the shared layer does most of the work. Don't touch scripts, data fetching, computed logic or API calls. This is a visual redesign.

## Phase 5: Polish

Go through `references/polish-checklist.md`. The items that most separate "polished" from "fine":
- `:focus-visible` rings on every interactive element (accent-colored, 2px, offset).
- Hover and active states on nav items, rows, buttons.
- Transitions of 150–200ms on color and background; the sidebar width animates; everything wrapped in `@media (prefers-reduced-motion: reduce)` to disable motion.
- Sticky topbar; the content area scrolls, not the whole shell.
- No layout jump when collapsing (main column follows `--sidebar-current-width`).
- Numbers in tables/KPIs use `font-variant-numeric: tabular-nums`.

## Phase 6: Verify and report

1. Run the production build (`npm run build` or equivalent). It must pass. Fix anything you broke.
2. If a browser tool is available (Playwright, Chrome automation), load the app and check: desktop full sidebar, desktop collapsed (reload, and it stays collapsed), ~768px tablet, ~375px mobile drawer (opens, closes on navigation/Escape/overlay). Visit every route. Open at least one modal and change a filter to confirm behaviour survived.
3. If you can't run a browser, say so plainly and list what the user should eyeball.

Report back with: what changed (files added/modified), the design decisions (palette, accent kept, spacing scale, breakpoint), anything from recon worth flagging (e.g. unrouted views), and what was verified and how.

## Things to keep intact

These come up in nearly every redesign; each one costs the user trust if it slips:
- **Behaviour.** Same routes, same modals, same events, same filters, same data. The diff should be templates and styles plus the new shell components.
- **Dependencies.** No new npm packages unless the user agrees. Everything here is doable with Vue + CSS + inline SVG.
- **Translations.** Existing i18n keys stay in use; new visible strings (e.g. "Collapse sidebar") go through the same i18n system if the project has one, with entries added to every locale file.
- **Accessibility.** `<nav aria-label>` landmark, `aria-current` on the active link, `aria-expanded`/`aria-controls` on the mobile menu button and collapse toggle, labels on icon-only buttons.
- **Explain the non-obvious.** Add brief code comments where the reason isn't self-evident: why `collapsed` persists but `mobileOpen` doesn't, why the drawer closes on route change, why `/` uses an exact match.
