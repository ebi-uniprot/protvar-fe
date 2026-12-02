import {GA_ID, SOCIAL_ENABLED} from "./constants/const";

function addScript(src: string) {
  const s = document.createElement('script');
  s.async = true;
  s.src = src;
  document.body.appendChild(s);
}

/** Google Analytics and the X widgets, each only when enabled in the build (.env). */
export function loadThirdPartyScripts() {
  if (GA_ID) {
    const w = window as any;
    w.dataLayer = w.dataLayer || [];
    w.gtag = function () { w.dataLayer.push(arguments); };
    w.gtag('js', new Date());
    w.gtag('config', GA_ID);
    addScript(`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`);
  }
  if (SOCIAL_ENABLED) addScript('https://platform.twitter.com/widgets.js');
}
