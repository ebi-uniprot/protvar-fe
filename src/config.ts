/**
 * Runtime settings, read from public/config.json before the first render, so a deployment can change them
 * without a rebuild. A missing or unreadable file keeps these defaults.
 * - name: product name in the header (logo title/alt)
 * - title: browser tab title (pages prefix it, e.g. "Help | ...")
 * - edition: short label shown next to the logo; empty = none
 * - notice: text of a strip above the header on every page; empty = none
 * - headerColor: header background (CSS colour); empty = the theme's
 * - announcement: show the release announcement above the header (dismissible)
 */
export interface AppConfig {
  name: string
  title: string
  edition: string
  notice: string
  headerColor: string
  announcement: boolean
}

export const appConfig: AppConfig = {
  name: 'ProtVar',
  title: 'EMBL-EBI ProtVar - Contextualising human missense variation',
  edition: '',
  notice: '',
  headerColor: '',
  announcement: true,
}

export async function loadConfig(): Promise<void> {
  try {
    const res = await fetch(`${process.env.PUBLIC_URL}/config.json`, {cache: 'no-cache'})
    if (res.ok) {
      const loaded = await res.json()
      for (const key of Object.keys(appConfig) as (keyof AppConfig)[]) {
        // only known keys, with the default's type
        if (typeof loaded[key] === typeof appConfig[key]) (appConfig as any)[key] = loaded[key]
      }
    }
  } catch {
    // keep the defaults
  }
  document.title = appConfig.title
  if (appConfig.headerColor) document.documentElement.style.setProperty('--color-header-bg', appConfig.headerColor)
}
