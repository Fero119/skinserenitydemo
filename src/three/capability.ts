import { useEffect, useState } from 'react';

export interface SerenityDropCapability {
  enabled: boolean;
  isMobile: boolean;
  isSoftwareGl: boolean;
  prefersReducedMotion: boolean;
  reason: 'ok' | 'reduced-motion' | 'low-memory' | 'no-webgl';
}

function probeWebGL(): { supported: boolean; isSoftwareGl: boolean } {
  if (typeof document === 'undefined') {
    return { supported: false, isSoftwareGl: false };
  }
  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null);

    if (!gl) {
      return { supported: false, isSoftwareGl: false };
    }

    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const rendererParam = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(rendererParam) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();

    const isSoftwareGl =
      /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);

    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: false };
  }
}

function evaluateCapability(): SerenityDropCapability {
  if (typeof window === 'undefined') {
    return {
      enabled: false,
      isMobile: false,
      isSoftwareGl: false,
      prefersReducedMotion: false,
      reason: 'no-webgl',
    };
  }

  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;
  const isMobile = window.innerWidth < 1024;

  if (prefersReducedMotion) {
    return {
      enabled: false,
      isMobile,
      isSoftwareGl: false,
      prefersReducedMotion: true,
      reason: 'reduced-motion',
    };
  }

  const deviceMemory = (navigator as Navigator & { deviceMemory?: number })
    .deviceMemory;
  if (typeof deviceMemory === 'number' && deviceMemory <= 4) {
    return {
      enabled: false,
      isMobile,
      isSoftwareGl: false,
      prefersReducedMotion: false,
      reason: 'low-memory',
    };
  }

  const { supported, isSoftwareGl } = probeWebGL();
  if (!supported) {
    return {
      enabled: false,
      isMobile,
      isSoftwareGl: false,
      prefersReducedMotion: false,
      reason: 'no-webgl',
    };
  }

  return {
    enabled: true,
    isMobile,
    isSoftwareGl,
    prefersReducedMotion: false,
    reason: 'ok',
  };
}

export function useSerenityDropCapability(): SerenityDropCapability {
  const [capability, setCapability] = useState<SerenityDropCapability>(() =>
    evaluateCapability()
  );

  useEffect(() => {
    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobileMq = window.matchMedia('(max-width: 1023px)');

    const update = () => {
      setCapability(evaluateCapability());
    };

    motionMq.addEventListener('change', update);
    mobileMq.addEventListener('change', update);
    return () => {
      motionMq.removeEventListener('change', update);
      mobileMq.removeEventListener('change', update);
    };
  }, []);

  return capability;
}
