# Shell patterns

Starting points, not drop-ins. Adapt names, colors, i18n calls and the API style (`<script setup>` vs `setup()` vs Options API) to match the project. Consistency with the existing codebase matters more than matching this file.

Contents:
1. tokens.css
2. useSidebar composable
3. Nav config and icons
4. AppSidebar.vue
5. AppTopbar.vue
6. Root layout (App.vue)
7. Shared component styles

---

## 1. tokens.css

Replace `--color-accent*` with the app's existing brand color (find it in current buttons, active nav tabs, links). Derive hover (~10% darker) and subtle (~8% opacity tint) variants.

```css
/* Design tokens: single source of truth for spacing, type, color and layout.
   Shell and shared component styles should reference these instead of raw values. */
:root {
  /* Spacing: 4px base scale */
  --space-0: 0;
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;

  /* Typography */
  --font-sans: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  --text-xs: 12px;
  --text-sm: 13px;
  --text-base: 14px;
  --text-md: 16px;
  --text-lg: 20px;
  --text-xl: 24px;
  --text-2xl: 30px;
  --leading-tight: 1.25;
  --leading-normal: 1.5;
  --weight-regular: 400;
  --weight-medium: 500;
  --weight-semibold: 600;

  /* Neutrals (slate ramp) */
  --gray-25: #fcfcfd;
  --gray-50: #f8fafc;
  --gray-100: #f1f5f9;
  --gray-200: #e2e8f0;
  --gray-300: #cbd5e1;
  --gray-400: #94a3b8;
  --gray-500: #64748b;
  --gray-600: #475569;
  --gray-700: #334155;
  --gray-800: #1e293b;
  --gray-900: #0f172a;

  /* Semantic surfaces and text */
  --color-bg: var(--gray-50);
  --color-surface: #ffffff;
  --color-surface-muted: var(--gray-100);
  --color-border: var(--gray-200);
  --color-border-strong: var(--gray-300);
  --color-text: var(--gray-900);
  --color-text-muted: var(--gray-500);
  --color-text-subtle: var(--gray-400);

  /* Brand accent: keep the app's existing brand color */
  --color-accent: #2563eb;
  --color-accent-hover: #1d4ed8;
  --color-accent-subtle: rgba(37, 99, 235, 0.08);
  --color-accent-contrast: #ffffff;

  /* Status */
  --color-success: #16a34a;
  --color-success-subtle: #f0fdf4;
  --color-warning: #d97706;
  --color-warning-subtle: #fffbeb;
  --color-danger: #dc2626;
  --color-danger-subtle: #fef2f2;
  --color-info: #0284c7;
  --color-info-subtle: #f0f9ff;

  /* Shape and depth */
  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-full: 999px;
  --shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.05);
  --shadow-md: 0 4px 12px rgba(15, 23, 42, 0.08);
  --shadow-lg: 0 12px 32px rgba(15, 23, 42, 0.12);
  --ring: 0 0 0 2px var(--color-surface), 0 0 0 4px var(--color-accent);

  /* Motion */
  --duration: 180ms;
  --ease: cubic-bezier(0.2, 0, 0, 1);

  /* Layout */
  --sidebar-width: 240px;
  --sidebar-width-collapsed: 64px;
  --topbar-height: 56px;
  --content-max-width: 1440px;
  --breakpoint-drawer: 1024px; /* reference only: media queries can't read custom properties */
}

@media (prefers-reduced-motion: reduce) {
  :root { --duration: 0ms; }
}
```

Import once at the entry, before other global styles:

```js
// main.js
import './styles/tokens.css'
```

Don't use `--font-sans: "Inter"` unless the project already loads Inter. Otherwise drop it from the stack so the system font is used; loading a webfont is a new external dependency.

---

## 2. useSidebar composable

```js
// src/composables/useSidebar.js
import { ref, watch } from 'vue'

const STORAGE_KEY = 'app.sidebar.collapsed'

// Read persisted preference defensively: localStorage can throw (private mode,
// disabled storage) and is absent during SSR.
function readCollapsed() {
  try {
    return typeof window !== 'undefined' && window.localStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

// Module-level state = singleton shared by sidebar, topbar and layout.
const collapsed = ref(readCollapsed())
// Not persisted on purpose: a drawer that reopens on page load is jarring.
const mobileOpen = ref(false)

watch(collapsed, (value) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, value ? '1' : '0')
  } catch {
    /* storage unavailable: preference just won't persist */
  }
})

export function useSidebar() {
  const toggleCollapsed = () => { collapsed.value = !collapsed.value }
  const openMobile = () => { mobileOpen.value = true }
  const closeMobile = () => { mobileOpen.value = false }
  const toggleMobile = () => { mobileOpen.value = !mobileOpen.value }
  return { collapsed, mobileOpen, toggleCollapsed, openMobile, closeMobile, toggleMobile }
}
```

---

## 3. Nav config and icons

Keep nav items in one array so the sidebar and the topbar title read from the same source. Mirror the router: every user-facing route appears once.

```js
// src/navigation.js
export const navSections = [
  {
    labelKey: 'nav.sectionOperations', // optional grouping; omit sections for <= 6 items
    items: [
      { to: '/', labelKey: 'nav.overview', icon: 'home', exact: true },
      { to: '/inventory', labelKey: 'nav.inventory', icon: 'box' },
      { to: '/orders', labelKey: 'nav.orders', icon: 'cart' },
    ],
  },
]
```

If the project has no i18n, use `label: 'Inventory'` instead of `labelKey`.

Icons: a tiny local component with a path map. 24×24 viewBox, `stroke="currentColor"`, `stroke-width="1.75"`, no fill, rendered at 20px. Draw simple, recognisable glyphs (home, box, cart, chart, trend, wallet, file, settings, chevrons, menu, x).

```vue
<!-- src/components/AppIcon.vue -->
<template>
  <svg :width="size" :height="size" viewBox="0 0 24 24" fill="none" stroke="currentColor"
       stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path v-for="(d, i) in paths" :key="i" :d="d" />
  </svg>
</template>

<script setup>
import { computed } from 'vue'
const props = defineProps({ name: { type: String, required: true }, size: { type: Number, default: 20 } })
const ICONS = {
  home: ['M3 10.5 12 3l9 7.5', 'M5 9.5V20h14V9.5', 'M10 20v-6h4v6'],
  box: ['M21 8 12 3 3 8l9 5 9-5Z', 'M3 8v8l9 5 9-5V8', 'M12 13v8'],
  cart: ['M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 8H6', 'M9 20h.01', 'M17 20h.01'],
  chart: ['M4 20V10', 'M10 20V4', 'M16 20v-7', 'M22 20H2'],
  trend: ['M3 17l6-6 4 4 8-8', 'M15 7h6v6'],
  wallet: ['M3 7h18v12H3z', 'M3 7l2-3h12l2 3', 'M16 13h2'],
  file: ['M14 3H6v18h12V7l-4-4Z', 'M14 3v4h4', 'M9 13h6', 'M9 17h6'],
  menu: ['M4 6h16', 'M4 12h16', 'M4 18h16'],
  x: ['M6 6l12 12', 'M18 6 6 18'],
  chevronsLeft: ['M11 17l-5-5 5-5', 'M18 17l-5-5 5-5'],
  chevronsRight: ['M13 17l5-5-5-5', 'M6 17l5-5-5-5'],
}
const paths = computed(() => ICONS[props.name] ?? [])
</script>
```

---

## 4. AppSidebar.vue

```vue
<template>
  <!-- Overlay only renders for the mobile drawer -->
  <div v-if="mobileOpen" class="sidebar-overlay" @click="closeMobile" />

  <aside
    id="app-sidebar"
    class="sidebar"
    :class="{ 'is-collapsed': collapsed, 'is-mobile-open': mobileOpen }"
  >
    <div class="sidebar-brand">
      <span class="brand-mark" aria-hidden="true">{{ brandInitial }}</span>
      <span class="brand-text">{{ t('nav.companyName') }}</span>
    </div>

    <nav class="sidebar-nav" :aria-label="t('nav.mainNavigation')">
      <div v-for="section in navSections" :key="section.labelKey" class="nav-section">
        <p v-if="section.labelKey" class="nav-section-label">{{ t(section.labelKey) }}</p>
        <router-link
          v-for="item in section.items"
          :key="item.to"
          :to="item.to"
          class="nav-item"
          :class="{ 'is-active': isActive(item) }"
          :title="collapsed ? t(item.labelKey) : undefined"
        >
          <AppIcon :name="item.icon" />
          <span class="nav-label">{{ t(item.labelKey) }}</span>
        </router-link>
      </div>
    </nav>

    <button
      type="button"
      class="sidebar-collapse"
      :aria-label="collapsed ? t('nav.expandSidebar') : t('nav.collapseSidebar')"
      :aria-expanded="!collapsed"
      aria-controls="app-sidebar"
      @click="toggleCollapsed"
    >
      <AppIcon :name="collapsed ? 'chevronsRight' : 'chevronsLeft'" />
      <span class="nav-label">{{ t('nav.collapseSidebar') }}</span>
    </button>
  </aside>
</template>

<script setup>
import { computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import AppIcon from './AppIcon.vue'
import { navSections } from '../navigation'
import { useSidebar } from '../composables/useSidebar'
import { useI18n } from '../composables/useI18n' // adapt to the project's i18n

const { t } = useI18n()
const route = useRoute()
const { collapsed, mobileOpen, toggleCollapsed, closeMobile } = useSidebar()

const brandInitial = computed(() => (t('nav.companyName') || 'A').charAt(0))

// '/' must match exactly, otherwise it would be "active" on every page.
const isActive = (item) =>
  item.exact ? route.path === item.to : route.path === item.to || route.path.startsWith(item.to + '/')

// Navigating from the drawer should dismiss it, as users expect on mobile.
watch(() => route.fullPath, closeMobile)

// Escape closes the drawer; body scroll is locked while it is open.
const onKey = (e) => { if (e.key === 'Escape') closeMobile() }
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
watch(mobileOpen, (open) => { document.body.style.overflow = open ? 'hidden' : '' })
</script>

<style scoped>
.sidebar {
  position: sticky;
  top: 0;
  height: 100vh;
  width: var(--sidebar-width);
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-4) var(--space-3);
  background: var(--color-surface);
  border-right: 1px solid var(--color-border);
  transition: width var(--duration) var(--ease);
  overflow: hidden;
}
.sidebar.is-collapsed { width: var(--sidebar-width-collapsed); }
.sidebar.is-collapsed .nav-label,
.sidebar.is-collapsed .brand-text,
.sidebar.is-collapsed .nav-section-label { display: none; }
.sidebar.is-collapsed .nav-item,
.sidebar.is-collapsed .sidebar-collapse { justify-content: center; }

.sidebar-brand {
  display: flex; align-items: center; gap: var(--space-3);
  height: 40px; padding: 0 var(--space-2);
}
.brand-mark {
  flex: none; width: 32px; height: 32px; border-radius: var(--radius-md);
  display: grid; place-items: center;
  background: var(--color-accent); color: var(--color-accent-contrast);
  font-weight: var(--weight-semibold);
}
.brand-text { font-weight: var(--weight-semibold); white-space: nowrap; }

.sidebar-nav { flex: 1; display: flex; flex-direction: column; gap: var(--space-4); overflow-y: auto; }
.nav-section { display: flex; flex-direction: column; gap: var(--space-1); }
.nav-section-label {
  margin: 0; padding: 0 var(--space-3);
  font-size: var(--text-xs); font-weight: var(--weight-medium);
  text-transform: uppercase; letter-spacing: 0.06em; color: var(--color-text-subtle);
}
.nav-item, .sidebar-collapse {
  display: flex; align-items: center; gap: var(--space-3);
  height: 36px; padding: 0 var(--space-3);
  border-radius: var(--radius-md);
  color: var(--color-text-muted); text-decoration: none;
  font-size: var(--text-base); font-weight: var(--weight-medium);
  white-space: nowrap;
  transition: background var(--duration) var(--ease), color var(--duration) var(--ease);
}
.nav-item:hover, .sidebar-collapse:hover { background: var(--color-surface-muted); color: var(--color-text); }
.nav-item.is-active { background: var(--color-accent-subtle); color: var(--color-accent); }
.nav-item:focus-visible, .sidebar-collapse:focus-visible { outline: none; box-shadow: var(--ring); }
.sidebar-collapse { border: 0; background: none; cursor: pointer; width: 100%; }

/* Drawer mode */
@media (max-width: 1023px) {
  .sidebar {
    position: fixed; z-index: 50; left: 0; top: 0;
    width: var(--sidebar-width) !important; /* drawer is always full width */
    transform: translateX(-100%);
    transition: transform var(--duration) var(--ease);
    box-shadow: var(--shadow-lg);
  }
  .sidebar.is-mobile-open { transform: translateX(0); }
  .sidebar .nav-label, .sidebar .brand-text, .sidebar .nav-section-label { display: initial !important; }
  .sidebar .nav-item { justify-content: flex-start !important; }
  .sidebar-collapse { display: none; }
  .sidebar-overlay {
    position: fixed; inset: 0; z-index: 40;
    background: rgba(15, 23, 42, 0.4);
  }
}
</style>
```

---

## 5. AppTopbar.vue

```vue
<template>
  <header class="topbar">
    <button
      type="button"
      class="topbar-menu"
      :aria-label="t('nav.openMenu')"
      :aria-expanded="mobileOpen"
      aria-controls="app-sidebar"
      @click="toggleMobile"
    >
      <AppIcon name="menu" />
    </button>
    <h1 class="topbar-title">{{ pageTitle }}</h1>
    <div class="topbar-actions">
      <slot name="actions" /> <!-- language switcher, profile menu, etc. -->
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AppIcon from './AppIcon.vue'
import { navSections } from '../navigation'
import { useSidebar } from '../composables/useSidebar'
import { useI18n } from '../composables/useI18n'

const { t } = useI18n()
const route = useRoute()
const { mobileOpen, toggleMobile } = useSidebar()

// Title comes from the same nav config as the sidebar, so it stays translated.
const pageTitle = computed(() => {
  const item = navSections.flatMap((s) => s.items).find((i) => i.to === route.path)
  return item ? t(item.labelKey) : ''
})
</script>

<style scoped>
.topbar {
  position: sticky; top: 0; z-index: 30;
  height: var(--topbar-height);
  display: flex; align-items: center; gap: var(--space-3);
  padding: 0 var(--space-8);
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: saturate(180%) blur(8px);
  border-bottom: 1px solid var(--color-border);
}
.topbar-title { margin: 0; font-size: var(--text-md); font-weight: var(--weight-semibold); }
.topbar-actions { margin-left: auto; display: flex; align-items: center; gap: var(--space-2); }
.topbar-menu {
  display: none; border: 0; background: none; cursor: pointer;
  padding: var(--space-2); border-radius: var(--radius-md); color: var(--color-text-muted);
}
.topbar-menu:focus-visible { outline: none; box-shadow: var(--ring); }
@media (max-width: 1023px) {
  .topbar { padding: 0 var(--space-4); }
  .topbar-menu { display: inline-flex; }
}
</style>
```

If the page already renders its own large heading, keep the topbar title small (as above) or drop it. Two competing H1s look unpolished. Use an `<h1>` in exactly one place.

---

## 6. Root layout (App.vue)

```vue
<template>
  <div class="app-shell" :class="{ 'sidebar-collapsed': collapsed }">
    <AppSidebar />
    <div class="app-main">
      <AppTopbar>
        <template #actions>
          <!-- move existing header widgets here unchanged, with all their event bindings -->
          <LanguageSwitcher />
          <ProfileMenu @show-profile-details="showProfileDetails = true" @show-tasks="showTasks = true" />
        </template>
      </AppTopbar>
      <!-- global filter bars stay directly above the content -->
      <main class="app-content">
        <router-view />
      </main>
    </div>
    <!-- existing modals unchanged -->
  </div>
</template>
```

```css
body {
  margin: 0;
  font-family: var(--font-sans);
  font-size: var(--text-base);
  line-height: var(--leading-normal);
  color: var(--color-text);
  background: var(--color-bg);
  -webkit-font-smoothing: antialiased;
}
.app-shell {
  display: grid;
  grid-template-columns: var(--sidebar-width) minmax(0, 1fr);
  min-height: 100vh;
  transition: grid-template-columns var(--duration) var(--ease);
}
.app-shell.sidebar-collapsed { grid-template-columns: var(--sidebar-width-collapsed) minmax(0, 1fr); }
.app-main { min-width: 0; display: flex; flex-direction: column; }
.app-content {
  width: 100%;
  max-width: var(--content-max-width);
  margin: 0 auto;
  padding: var(--space-8);
  box-sizing: border-box;
}
@media (max-width: 1023px) {
  .app-shell, .app-shell.sidebar-collapsed { grid-template-columns: minmax(0, 1fr); }
  .app-content { padding: var(--space-4); }
}
```

`minmax(0, 1fr)` and `min-width: 0` stop wide tables and charts from pushing the main column past the viewport, a classic grid overflow bug.

---

## 7. Shared component styles

Bring existing global classes onto tokens rather than renaming them, since views already depend on the class names.

```css
.page-header { display: flex; align-items: flex-end; justify-content: space-between; gap: var(--space-4); margin-bottom: var(--space-6); }
.page-header h2 { margin: 0; font-size: var(--text-xl); font-weight: var(--weight-semibold); letter-spacing: -0.01em; }
.page-header p { margin: var(--space-1) 0 0; color: var(--color-text-muted); }

.card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  padding: var(--space-5);
}
.card-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-4); }
.card-title { margin: 0; font-size: var(--text-md); font-weight: var(--weight-semibold); }

.stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: var(--space-4); margin-bottom: var(--space-6); }
.stat-label { font-size: var(--text-xs); color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.05em; font-weight: var(--weight-medium); }
.stat-value { font-size: var(--text-2xl); font-weight: var(--weight-semibold); font-variant-numeric: tabular-nums; }

table { width: 100%; border-collapse: collapse; font-size: var(--text-base); }
th {
  text-align: left; padding: var(--space-3) var(--space-4);
  font-size: var(--text-xs); font-weight: var(--weight-medium); text-transform: uppercase; letter-spacing: 0.05em;
  color: var(--color-text-muted); background: var(--color-surface-muted); border-bottom: 1px solid var(--color-border);
}
td { padding: var(--space-3) var(--space-4); border-bottom: 1px solid var(--color-border); font-variant-numeric: tabular-nums; }
tbody tr { transition: background var(--duration) var(--ease); }
tbody tr:hover { background: var(--gray-25); }

.badge {
  display: inline-flex; align-items: center; gap: var(--space-1);
  padding: 2px var(--space-2); border-radius: var(--radius-full);
  font-size: var(--text-xs); font-weight: var(--weight-medium);
}
.badge.success { background: var(--color-success-subtle); color: var(--color-success); }
.badge.warning { background: var(--color-warning-subtle); color: var(--color-warning); }
.badge.danger  { background: var(--color-danger-subtle);  color: var(--color-danger); }
.badge.info    { background: var(--color-info-subtle);    color: var(--color-info); }

button, select, input { font: inherit; }
:where(button, a, select, input, textarea):focus-visible { outline: none; box-shadow: var(--ring); }
```
