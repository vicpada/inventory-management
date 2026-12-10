# Polish checklist

Use in Phase 5 (polish) and Phase 6 (verify). Not every item applies to every app; skip what doesn't, but don't skip silently. Mention notable gaps in the final report.

## Layout and spacing
- [ ] Shell, page headers, cards, tables, filter bars use `--space-*` tokens, not raw px.
- [ ] One consistent content padding (desktop `--space-8`, mobile `--space-4`) on every page.
- [ ] Equal gaps between sibling cards/sections on every page (usually `--space-6`).
- [ ] Left edges align: page title, filter bar, and first card share the same left line.
- [ ] Wide content (tables, charts) scrolls inside its card instead of overflowing the page.
- [ ] No page adds its own top margin that fights the shell padding.

## Typography
- [ ] Body text 14px; one page-title size; one card-title size.
- [ ] Muted text uses `--color-text-muted`, not ad-hoc grays.
- [ ] Numeric columns and KPI values use `tabular-nums` and are right-aligned where they're compared.
- [ ] Exactly one `<h1>` per view.

## Color and depth
- [ ] Brand accent preserved and used sparingly: active nav, primary buttons, links, focus ring.
- [ ] Status colors consistent across badges, KPI accents, chart highlights.
- [ ] Borders do most of the separation work; shadows are soft and rare.
- [ ] Text contrast meets WCAG AA (4.5:1 body, 3:1 large); check muted text on gray backgrounds.

## Sidebar and navigation
- [ ] Every routed page is in the sidebar; the active item is unambiguous; `/` doesn't stay active elsewhere.
- [ ] Collapsed rail: icons centered, tooltips/titles present, accessible names intact.
- [ ] Collapse preference survives a reload.
- [ ] Main column resizes smoothly with no content jump on collapse.
- [ ] Drawer (below the breakpoint): opens from the menu button, closes on overlay click, Escape, and navigation; body doesn't scroll behind it.

## Interaction states
- [ ] Hover state on nav items, table rows, buttons, clickable cards.
- [ ] `:focus-visible` ring on every interactive element; tab order is logical (sidebar, then topbar, then content).
- [ ] Transitions 150–200ms, disabled under `prefers-reduced-motion`.
- [ ] Loading, empty and error states use the same card/padding language as the rest.

## Integrity
- [ ] Production build passes.
- [ ] Every modal/dialog that opened before still opens (and sits above the sidebar: check z-index).
- [ ] Global filters still change the data.
- [ ] All visible strings still go through i18n; new strings added to every locale.
- [ ] No new dependencies in package.json; no emojis; no leftover dead CSS from the old top nav.
