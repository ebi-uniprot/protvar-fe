export const TITLE='EMBL-EBI ProtVar - Contextualising human missense variation'

// URLs
export const API_URL = process.env.REACT_APP_API_BASE_URL;

// Third-party services; a build can switch them off
export const GA_ID = process.env.REACT_APP_GA_ID || '';              // Google Analytics; empty = off
export const SOCIAL_ENABLED = process.env.REACT_APP_SOCIAL !== 'false'; // X timeline + follow, mailing-list signup
export const PV_FTP = 'https://ftp.ebi.ac.uk/pub/databases/ProtVar'

// Results pagination constants
export const PERMITTED_PAGE_SIZES = [25, 50, 100]
export const DEFAULT_PAGE = 1
export const DEFAULT_PAGE_SIZE = 25

// Request and response content types
export const DEFAULT_HEADERS = {"Content-Type": "application/json", Accept: "*"};

// Storage keys are defined in src/constants/storage.ts