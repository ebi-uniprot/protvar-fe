// Can this browser draw WebGL at all? False when the browser has switched it off (e.g. Chrome after repeated
// graphics-process crashes, until it restarts) or hardware acceleration is off. Checked once per page: the probe
// context is given back straight away.
let available: boolean | undefined;

export function webglAvailable(): boolean {
  if (available === undefined) {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
      available = !!gl;
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      available = false;
    }
  }
  return available;
}

export const WEBGL_OFF_HINT =
  'Your browser has turned off WebGL, which the 3D view needs. Restarting the browser usually brings it back; ' +
  'if not, check that hardware (graphics) acceleration is on in its settings.';
