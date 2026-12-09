export const WHITE = {r:255, g:255, b:255}

// Mol* 3D viewer background. Blue-grey in dark theme (matches --color-bg-primary
// dark = #1f2a36), white otherwise. Read from <html data-theme> at call time.
export const VIEWER_DARK_BG = {r:31, g:42, b:54}
export const viewerBgColor = () =>
  (typeof document !== 'undefined' &&
   document.documentElement.getAttribute('data-theme') === 'dark')
    ? VIEWER_DARK_BG : WHITE