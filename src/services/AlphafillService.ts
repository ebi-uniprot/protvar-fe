import {ALPHAFILL_URL} from "../constants/ExternalUrls";

/**
 * Whether AlphaFill has a model for the accession: a GET (HEAD returns 404 even for existing entries, and a
 * Range request is ignored), stopped as soon as the status arrives, so the model file (~0.4-0.5 MB) isn't
 * downloaded here: Mol* fetches it when the model is opened.
 */
export const hasAlphafillStructure = async (accession: string): Promise<boolean> => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(ALPHAFILL_URL + accession, { signal: controller.signal });
    response.body?.cancel().catch(() => {});
    return response.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timeout);
  }
};
