import React from "react";
import {createRoot} from "react-dom/client";
import {BrowserRouter} from "react-router";

import App from './ui/App';
import {loadThirdPartyScripts} from './thirdParty';
import {loadConfig, PUBLIC_URL} from './config';
// IBM Plex Sans (the EBI Visual Framework font), self-hosted: no third-party font request
import '@fontsource/ibm-plex-sans/400.css';
import '@fontsource/ibm-plex-sans/500.css';
import '@fontsource/ibm-plex-sans/600.css';
import '@fontsource/ibm-plex-sans/700.css';

const root = createRoot(document.getElementById("root") as HTMLElement);
loadConfig().then(() => root.render(
  <BrowserRouter basename={PUBLIC_URL}>
    <App/>
  </BrowserRouter>
));
loadThirdPartyScripts();
