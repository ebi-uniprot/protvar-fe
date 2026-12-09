/* eslint-disable @typescript-eslint/no-explicit-any */
declare module 'pdbe-molstar';

// the <pdbe-molstar> custom element (React 19 types: JSX lives in the react module)
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'pdbe-molstar': any;
    }
  }
}
export {}
