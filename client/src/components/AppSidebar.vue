<template>
  <!-- Backdrop only exists for the mobile drawer -->
  <div v-if="mobileOpen" class="sidebar-overlay" @click="closeMobile" />

  <aside
    id="app-sidebar"
    class="sidebar"
    :class="{ 'is-collapsed': collapsed, 'is-mobile-open': mobileOpen }"
  >
    <div class="sidebar-brand">
      <span class="brand-mark" aria-hidden="true">{{ brandInitial }}</span>
      <div class="brand-text">
        <span class="brand-name">{{ t('nav.companyName') }}</span>
        <span class="brand-subtitle">{{ t('nav.subtitle') }}</span>
      </div>
    </div>

    <nav class="sidebar-nav" :aria-label="t('nav.mainNavigation')">
      <router-link
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        class="nav-item"
        :class="{ 'is-active': isNavActive(item, route.path) }"
        :aria-current="isNavActive(item, route.path) ? 'page' : undefined"
        :title="collapsed ? t(item.labelKey) : undefined"
        :aria-label="collapsed ? t(item.labelKey) : undefined"
      >
        <AppIcon :name="item.icon" />
        <span class="nav-label">{{ t(item.labelKey) }}</span>
      </router-link>
    </nav>

    <button
      type="button"
      class="sidebar-collapse"
      :aria-label="collapsed ? t('nav.expandSidebar') : t('nav.collapseSidebar')"
      :title="collapsed ? t('nav.expandSidebar') : undefined"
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
import { watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import AppIcon from './AppIcon.vue'
import { navItems, isNavActive } from '../navigation'
import { useSidebar } from '../composables/useSidebar'
import { useI18n } from '../composables/useI18n'

const { t } = useI18n()
const route = useRoute()
const { collapsed, mobileOpen, toggleCollapsed, closeMobile } = useSidebar()

// The mark is a logo, so it stays constant across locales. Deriving it from the
// translated company name turned it into "触" in Japanese.
const brandInitial = 'C'

// Navigating from inside the drawer should dismiss it, as users expect on mobile;
// otherwise the drawer would keep covering the page they just opened.
watch(() => route.fullPath, closeMobile)

// Escape closes the drawer. Only the drawer reacts: on desktop mobileOpen is always false.
const onKeydown = (e) => {
  if (e.key === 'Escape' && mobileOpen.value) closeMobile()
}

// If the viewport grows past the drawer breakpoint while the drawer is open, reset it so
// the body scroll lock (below) is not left stuck on with no visible overlay.
const desktopQuery = typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)') : null
const onBreakpoint = (e) => { if (e.matches) closeMobile() }

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  desktopQuery?.addEventListener('change', onBreakpoint)
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  desktopQuery?.removeEventListener('change', onBreakpoint)
  document.body.style.overflow = ''
})

// Lock page scroll behind the open drawer, and move keyboard focus with it: into the
// drawer when it opens (otherwise focus stays on the menu button behind the overlay),
// and back to the menu button when it closes so keyboard users keep their place.
watch(mobileOpen, async (open) => {
  document.body.style.overflow = open ? 'hidden' : ''
  await nextTick()
  if (open) {
    document.querySelector('#app-sidebar .nav-item.is-active, #app-sidebar .nav-item')?.focus()
  } else if (document.activeElement?.closest?.('#app-sidebar') || document.activeElement === document.body) {
    // Only reclaim focus if it was in the drawer (or lost); a route change that closed the
    // drawer should not yank focus away from wherever the user already is.
    document.querySelector('.topbar-menu')?.focus()
  }
})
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
  background: var(--board);
  color: var(--board-text);
  transition: width var(--duration) var(--ease);
  overflow: hidden;
  /* Same layer as the topbar: they sit in different grid columns so never overlap on desktop */
  z-index: var(--z-topbar);
}

.sidebar.is-collapsed { width: var(--sidebar-width-collapsed); }
.sidebar.is-collapsed .nav-label,
.sidebar.is-collapsed .brand-text { display: none; }
.sidebar.is-collapsed .nav-item,
.sidebar.is-collapsed .sidebar-collapse { justify-content: center; padding: 0; }
.sidebar.is-collapsed .sidebar-brand { justify-content: center; padding: 0; }

.sidebar-brand {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-height: 44px;
  padding: 0 var(--space-2);
}

.brand-mark {
  flex: none;
  width: 32px;
  height: 32px;
  border-radius: var(--radius-control);
  display: grid;
  place-items: center;
  background: var(--copper);
  color: var(--color-accent-contrast);
  font-weight: var(--weight-semibold);
  font-size: var(--text-md);
}

.brand-text { display: flex; flex-direction: column; min-width: 0; }
.brand-name {
  color: #ffffff;
  font-size: var(--text-base);
  font-weight: var(--weight-semibold);
  line-height: var(--leading-tight);
  white-space: nowrap;
}
.brand-subtitle {
  color: var(--board-text-muted);
  font-size: var(--text-xs);
  line-height: var(--leading-tight);
  white-space: nowrap;
}

.sidebar-nav {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  overflow-y: auto;
}

.nav-item,
.sidebar-collapse {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  height: 40px;
  padding: 0 var(--space-3);
  border: 0;
  border-radius: var(--radius-control);
  background: none;
  color: var(--board-text);
  text-decoration: none;
  font-size: var(--text-base);
  font-weight: var(--weight-medium);
  white-space: nowrap;
  cursor: pointer;
  transition: background var(--duration) var(--ease), color var(--duration) var(--ease);
}

.sidebar-collapse { width: 100%; }

.nav-item:hover,
.sidebar-collapse:hover {
  background: var(--board-raised);
  color: #ffffff;
}

.nav-item.is-active {
  background: var(--board-raised);
  color: #ffffff;
}

/* 2px copper trace on the active item, like a trace on a board */
.nav-item.is-active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 8px;
  bottom: 8px;
  width: 2px;
  border-radius: 2px;
  background: var(--copper);
}

.nav-item:focus-visible,
.sidebar-collapse:focus-visible {
  outline: 2px solid var(--copper);
  outline-offset: 2px;
  box-shadow: none;
}

/* Drawer mode: below 1024px the sidebar is off-canvas */
@media (max-width: 1023px) {
  .sidebar,
  .sidebar.is-collapsed {
    position: fixed;
    left: 0;
    top: 0;
    z-index: var(--z-drawer);
    /* A drawer is always full width: the persisted collapsed state is ignored here */
    width: var(--sidebar-width);
    max-width: 85vw;
    transform: translateX(-100%);
    /* Hidden (not just offscreen) so closed-drawer links drop out of the tab order */
    visibility: hidden;
    transition: transform var(--duration) var(--ease), visibility 0s linear var(--duration);
    box-shadow: var(--shadow-drawer);
  }

  .sidebar.is-mobile-open {
    transform: translateX(0);
    visibility: visible;
    transition: transform var(--duration) var(--ease), visibility 0s;
  }

  .sidebar.is-collapsed .nav-label,
  .sidebar.is-collapsed .brand-text { display: revert; }
  .sidebar.is-collapsed .brand-text { display: flex; }
  .sidebar.is-collapsed .nav-item { justify-content: flex-start; padding: 0 var(--space-3); }
  .sidebar.is-collapsed .sidebar-brand { justify-content: flex-start; padding: 0 var(--space-2); }

  .sidebar-collapse { display: none; }

  .sidebar-overlay {
    position: fixed;
    inset: 0;
    z-index: var(--z-overlay);
    background: rgba(15, 23, 42, 0.5);
  }
}
</style>
