export interface WebGLCapability {
  webgl2: boolean;
  isSoftwareGl: boolean;
  rendererName: string;
}

let cachedCapability: WebGLCapability | null = null;

/**
 * Probes WebGL2 support and checks the GPU renderer string for software rasterizers.
 * Never infers capability from the user agent. Frees the temporary probe context.
 */
export function detectWebGLCapability(): WebGLCapability {
  if (cachedCapability) return cachedCapability;
  if (typeof document === 'undefined') {
    cachedCapability = { webgl2: false, isSoftwareGl: true, rendererName: 'unavailable' };
    return cachedCapability;
  }

  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) {
      cachedCapability = { webgl2: false, isSoftwareGl: true, rendererName: 'none' };
      return cachedCapability;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const rendererName = String(gl.getParameter(param) ?? 'unknown');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render|Mesa OffScreen/i.test(rendererName);
    cachedCapability = { webgl2: true, isSoftwareGl, rendererName };
    return cachedCapability;
  } catch {
    cachedCapability = { webgl2: false, isSoftwareGl: true, rendererName: 'error' };
    return cachedCapability;
  }
}

export function getTargetPixelRatio(isSoftwareGl: boolean): number {
  if (isSoftwareGl) return 1;
  if (typeof window === 'undefined') return 1;
  const isMobile = window.matchMedia?.('(pointer: coarse)').matches || window.innerWidth < 768;
  const cap = isMobile ? 1.5 : 2;
  return Math.min(window.devicePixelRatio || 1, cap);
}
