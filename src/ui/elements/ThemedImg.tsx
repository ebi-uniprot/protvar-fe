import React from 'react';

// An image drawn for one ground: both are in the page, CSS shows the one for the current theme
const ThemedImg = ({ light, dark, alt, className }: { light: string; dark: string; alt: string; className?: string }) => (
  <>
    <img src={light} loading="lazy" alt={alt} className={`${className ?? ''} theme-light-only`} />
    <img src={dark} loading="lazy" alt={alt} className={`${className ?? ''} theme-dark-only`} />
  </>
);

export default ThemedImg;
