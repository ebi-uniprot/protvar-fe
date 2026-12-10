/**
 * Minimal 3Dmol.js viewer for a single small molecule (one amino-acid SDF),
 * rendered as ball-and-stick on the given canvas.
 *
 * Uses 3Dmol rather than molstar: a 3Dmol viewer is just a canvas, so two of
 * them start instantly, and its chunk is ~1/4 the size of the molstar-core one
 * (pdbe-molstar ships its own prebuilt molstar, which this view can't share).
 * 3Dmol is imported dynamically so it is code-split out of the main bundle and
 * only loaded when the 3D view is actually opened.
 */
import type { GLViewer } from '3dmol';

// Each viewer's WebGL context, so it can be given back when the canvas leaves the page: browsers allow ~16
// live contexts per page, and an unreleased one lingers until GC, starving later viewers (Mol*: "WebGL does
// not seem to be available").
const contexts = new WeakMap<HTMLCanvasElement, WebGLRenderingContext | WebGL2RenderingContext>();

export function releaseCanvas(canvas: HTMLCanvasElement): void {
  contexts.get(canvas)?.getExtension('WEBGL_lose_context')?.loseContext();
  contexts.delete(canvas);
}

export class ResidueViewer {
  private viewer: GLViewer | null = null;
  // Initial framing (the SDFs are pre-aligned to a canonical pose), for reset.
  private home: any[] | null = null;

  async mount(canvas: HTMLCanvasElement, container: HTMLDivElement): Promise<void> {
    const $3Dmol = await import('3dmol');
    // Transparent: the card behind shows through, in either theme (and a theme switch needs no remount).
    // Black, not white: 3Dmol's canvas isn't premultiplied, so a white clear at alpha 0 still shows white.
    this.viewer = $3Dmol.createViewer(container, {
      canvas,
      backgroundColor: 'black',
      backgroundAlpha: 0,
    });
    if (!this.viewer) throw new Error('Could not initialise the 3D viewer.');
    // 3Dmol redraws on every container resize, also down to 0×0 (a panel closing, a hidden tab), which the
    // browser rejects as GL errors: skip resizes while there is nothing to draw into.
    const viewer = this.viewer;
    const resize = viewer.resize.bind(viewer);
    viewer.resize = () => (container.offsetWidth > 0 && container.offsetHeight > 0 ? resize() : viewer);
    // the context 3Dmol made (getContext returns the existing one; the other type gives null)
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    if (gl) contexts.set(canvas, gl);
  }

  async load(url: string): Promise<void> {
    const viewer = this.viewer;
    if (!viewer) return;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Could not load the 3D structure (${res.status}).`);
    const sdf = await res.text();
    if (this.viewer !== viewer) return; // disposed while fetching
    viewer.clear();
    viewer.addModel(sdf, 'sdf');
    viewer.setStyle({}, { stick: { radius: 0.12 }, sphere: { scale: 0.2 } });
    viewer.zoomTo();
    viewer.render();
    this.home = viewer.getView();
  }

  setSpin(on: boolean): void {
    this.viewer?.spin(on ? 'y' : false);
  }

  /** Reset to the initial pose (undoes any spin/drag). */
  reset(): void {
    if (this.viewer && this.home) this.viewer.setView(this.home);
  }

  // destroy, not just clear: unhooks 3Dmol's resize/visibility observers and window listener, so a closed
  // viewer never redraws again. The canvas (ours) and its context stay, for reuse or releaseCanvas.
  dispose(): void {
    this.viewer?.destroy();
    this.viewer = null;
  }
}
