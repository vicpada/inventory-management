// Single source of truth for navigation: the sidebar renders it and the topbar
// derives the translated page title from it. Mirrors the routes in main.js.
export const navItems = [
  // exact: '/' would otherwise be a prefix of every path and stay highlighted everywhere
  { to: '/', labelKey: 'nav.overview', icon: 'home', exact: true },
  { to: '/inventory', labelKey: 'nav.inventory', icon: 'box' },
  { to: '/orders', labelKey: 'nav.orders', icon: 'cart' },
  { to: '/spending', labelKey: 'nav.finance', icon: 'wallet' },
  { to: '/demand', labelKey: 'nav.demandForecast', icon: 'trend' },
  { to: '/reports', labelKey: 'nav.reports', icon: 'file' }
]

// Active when the path matches exactly, or (for non-root items) is a nested child path.
export function isNavActive(item, path) {
  if (item.exact) return path === item.to
  return path === item.to || path.startsWith(item.to + '/')
}
