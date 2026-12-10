import { ref, watch } from 'vue'

const STORAGE_KEY = 'app.sidebar.collapsed'

// localStorage can throw (private mode, disabled storage), so every access is guarded.
function readCollapsed() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

// Module-level refs make this a singleton shared by the sidebar, topbar and layout.
// Persisted: the rail/expanded choice is a long-lived layout preference.
const collapsed = ref(readCollapsed())
// Deliberately NOT persisted: a drawer that reopens on every page load is jarring.
const mobileOpen = ref(false)

watch(collapsed, (value) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, value ? '1' : '0')
  } catch {
    /* storage unavailable: the preference just won't persist */
  }
})

export function useSidebar() {
  const toggleCollapsed = () => { collapsed.value = !collapsed.value }
  const openMobile = () => { mobileOpen.value = true }
  const closeMobile = () => { mobileOpen.value = false }
  const toggleMobile = () => { mobileOpen.value = !mobileOpen.value }
  return { collapsed, mobileOpen, toggleCollapsed, openMobile, closeMobile, toggleMobile }
}
