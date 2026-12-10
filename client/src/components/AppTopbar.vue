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
    <!-- The only h1 in the app; views use h2 for their page header -->
    <h1 class="topbar-title">{{ pageTitle }}</h1>
    <div class="topbar-actions">
      <slot name="actions" />
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AppIcon from './AppIcon.vue'
import { navItems, isNavActive } from '../navigation'
import { useSidebar } from '../composables/useSidebar'
import { useI18n } from '../composables/useI18n'

const { t } = useI18n()
const route = useRoute()
const { mobileOpen, toggleMobile } = useSidebar()

// Title comes from the same nav config as the sidebar so it stays translated.
const pageTitle = computed(() => {
  const item = navItems.find((i) => isNavActive(i, route.path))
  return item ? t(item.labelKey) : ''
})
</script>

<style scoped>
.topbar {
  position: sticky;
  top: 0;
  z-index: var(--z-topbar); /* above the filter bar; the open dropdowns inside live in this layer */
  height: var(--topbar-height);
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: 0 var(--space-8);
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
}

/* Every view renders its own visible page header (h2 + description) directly below,
   so showing the title here too would repeat it. Keep the h1 for screen readers and
   document outline, but hide it visually. */
.topbar-title {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}

.topbar-actions {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.topbar-menu {
  display: none;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-control);
  background: var(--color-surface);
  color: var(--color-text-secondary);
  cursor: pointer;
}

.topbar-menu:hover { background: var(--color-surface-muted); }

@media (max-width: 1023px) {
  .topbar { padding: 0 var(--space-4); }
  .topbar-menu { display: inline-flex; }
}
</style>
