/**
 * Runtime settings, read from public/config.json before the first render, so a deployment can change them
 * without a rebuild. A missing or unreadable file keeps these defaults.
 * - name: product name in the header (logo title/alt)
 * - title: browser tab title (pages prefix it, e.g. "Help | ...")
 * - edition: short label shown next to the logo; empty = none
 * - notice: text of a strip above the header on every page; empty = none
 * - headerColor: header background in the light theme (CSS colour); empty = the theme's. Dark keeps its own
 * - announcement: show the release announcement above the header (dismissible)
 * - linksOff: links switched off: still shown as links, muted and not clickable. Each entry is a host (covers its
 *   subdomains), optionally with a path prefix, e.g. "ensembl.org" or "www.ebi.ac.uk/pdbe"; empty = all links on
 */
// the site's base path without the trailing slash: "/ProtVar" (Vite's base, vite.config.ts)
export const PUBLIC_URL = import.meta.env.BASE_URL.replace(/\/$/, '')

export interface AppConfig {
  name: string
  title: string
  edition: string
  notice: string
  headerColor: string
  announcement: boolean
  linksOff: string[]
}

export const appConfig: AppConfig = {
  name: 'ProtVar',
  title: 'EMBL-EBI ProtVar - Contextualising human missense variation',
  edition: '',
  notice: '',
  headerColor: '',
  announcement: true,
  linksOff: [],
}

export async function loadConfig(): Promise<void> {
  try {
    const res = await fetch(`${PUBLIC_URL}/config.json`, {cache: 'no-cache'})
    if (res.ok) {
      const loaded = await res.json()
      for (const key of Object.keys(appConfig) as (keyof AppConfig)[]) {
        // only known keys, with the default's type
        if (Array.isArray(appConfig[key])) {
          if (Array.isArray(loaded[key])) (appConfig as any)[key] = loaded[key].filter((v: unknown) => typeof v === 'string')
        } else if (typeof loaded[key] === typeof appConfig[key]) (appConfig as any)[key] = loaded[key]
      }
    }
  } catch {
    // keep the defaults
  }
  document.title = appConfig.title
  if (appConfig.headerColor) document.documentElement.style.setProperty('--config-header-bg', appConfig.headerColor)
}

/** Tooltip on a switched-off link. */
export const LINK_OFF_TITLE = 'Links to this site are switched off here'

/**
 * False for a link matching a linksOff entry: same host or a subdomain, and, if the entry has a path, a URL path
 * equal to it or under it ("www.ebi.ac.uk/pdbe" matches /pdbe and /pdbe/..., not /pdbe-kb). Relative and same-site
 * links are always allowed.
 */
export function linkAllowed(url: string): boolean {
  if (appConfig.linksOff.length === 0) return true
  let u: URL
  try {
    u = new URL(url, window.location.href)
  } catch {
    return true
  }
  const host = u.hostname.toLowerCase()
  const path = u.pathname.toLowerCase()
  return !appConfig.linksOff.some(off => {
    const entry = off.trim().toLowerCase().replace(/\/+$/, '')
    const slash = entry.indexOf('/')
    const h = slash < 0 ? entry : entry.slice(0, slash)
    const p = slash < 0 ? '' : entry.slice(slash)
    if (h === '' || !(host === h || host.endsWith('.' + h))) return false
    return p === '' || path === p || path.startsWith(p + '/')
  })
}
