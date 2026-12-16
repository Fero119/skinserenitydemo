import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import {
  ACESFilmicToneMapping,
  CanvasTexture,
  Color,
  CubeCamera,
  DirectionalLight,
  Group,
  HalfFloatType,
  HemisphereLight,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  setConsoleFunction,
  ShaderMaterial,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  WebGLCubeRenderTarget,
  type Material,
  type Texture,
  type WebGLRenderTarget,
} from 'three';
import {
  createPortal,
  createRoot,
  extend,
  useFrame,
  useThree,
  type ReconcilerRoot,
} from '@react-three/fiber';
import { MeshTransmissionMaterial } from '@react-three/drei/core/MeshTransmissionMaterial';
import { Lightformer } from '@react-three/drei/core/Lightformer';
import { useScroll, useSpring } from 'motion/react';
import { createTeardropGeometry } from './dropGeometry';

extend({
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  TorusGeometry,
});

// @react-three/fiber v9 internally instantiates THREE.Clock; suppress only that
// upstream deprecation notice while forwarding all other Three.js messages intact.
setConsoleFunction((type, message, ...params) => {
  if (
    type === 'warn' &&
    typeof message === 'string' &&
    message.startsWith('THREE.Clock:')
  ) {
    return;
  }
  const fn =
    type === 'error'
      ? console.error
      : type === 'warn'
        ? console.warn
        : console.log;
  fn(message, ...params);
});

export type CategoryCardId =
  | 'cat-injectables'
  | 'cat-face-body'
  | 'cat-wellness';

export interface SerenitySectionRefs {
  hero: RefObject<HTMLElement | null>;
  heroH1: RefObject<HTMLElement | null>;
  heroTextCol: RefObject<HTMLElement | null>;
  heroRightCol: RefObject<HTMLElement | null>;
  heroMobileStage: RefObject<HTMLElement | null>;

  explorer: RefObject<HTMLElement | null>;
  explorerCopy: RefObject<HTMLElement | null>;
  explorerPanel: RefObject<HTMLElement | null>;
  explorerMobileStage: RefObject<HTMLElement | null>;

  categories: RefObject<HTMLElement | null>;
  categoriesHeader: RefObject<HTMLElement | null>;
  categoriesMobileStage: RefObject<HTMLElement | null>;
  catCards: Record<CategoryCardId, RefObject<HTMLElement | null>>;

  provider: RefObject<HTMLElement | null>;
  providerStage: RefObject<HTMLElement | null>;
  providerTextCol: RefObject<HTMLElement | null>;
  providerMobileStage: RefObject<HTMLElement | null>;

  vip: RefObject<HTMLElement | null>;
  vipHeader: RefObject<HTMLElement | null>;
  vipCards: RefObject<HTMLElement | null>;
  vipDesktopStage: RefObject<HTMLElement | null>;
  vipMobileStage: RefObject<HTMLElement | null>;

  finalCta: RefObject<HTMLElement | null>;
  finalStage: RefObject<HTMLElement | null>;
}

export interface SerenityDropSceneProps {
  sectionRefs: SerenitySectionRefs;
  hoveredCategoryId: CategoryCardId | null;
  isMobile: boolean;
  isSoftwareGl: boolean;
  onFinalRippleTrigger: (active: boolean) => void;
  onReady?: () => void;
}

interface ScrollState {
  hero: number;
  explorer: number;
  categories: number;
  provider: number;
  vip: number;
  finalCta: number;
}

interface KeyframeTarget {
  x: number;
  y: number;
  scale: number;
  boxW: number;
  boxH: number;
  screenY: number;
  inView: boolean;
}

export const SMALL_DROP_TINTS: Record<CategoryCardId, string> = {
  'cat-injectables': '#C9D6CE',
  'cat-face-body': '#A4B7AB',
  'cat-wellness': '#7F9C8E',
};

const SMALL_DROP_SURFACE_TINTS: Record<CategoryCardId, string> = {
  'cat-injectables': '#E0EAE4',
  'cat-face-body': '#CFE0D6',
  'cat-wellness': '#B4CBBE',
};

const CATEGORY_ORDER: CategoryCardId[] = [
  'cat-injectables',
  'cat-face-body',
  'cat-wellness',
];

const CAMERA_FOV = 32;
const CAMERA_Z = 10;
const DROP_NATIVE_WIDTH = 0.96;
const DROP_NATIVE_HEIGHT = 1.25;
const SPRING_CONFIG = { stiffness: 80, damping: 20 };
const MAX_TILT_RAD = MathUtils.degToRad(4);

const TRANSMISSION_BG = new Color('#EAEAE4');
const FINAL_CTA_SCREEN_COLOR = new Color('#47574C');
const FINAL_CTA_FBO_COLOR = new Color('#EAEAE4');

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function getViewportWorldSize(vw: number, vh: number): {
  visibleWidth: number;
  visibleHeight: number;
  pxPerUnit: number;
} {
  const safeW = Math.max(1, vw);
  const safeH = Math.max(1, vh);
  const vFov = MathUtils.degToRad(CAMERA_FOV);
  const visibleHeight = 2 * Math.tan(vFov / 2) * CAMERA_Z;
  const visibleWidth = visibleHeight * (safeW / safeH);
  const pxPerUnit = safeH / visibleHeight;
  return { visibleWidth, visibleHeight, pxPerUnit };
}

function screenToWorldAtZ(
  clientX: number,
  clientY: number,
  vw: number,
  vh: number,
  z = 0
): [number, number] {
  const safeW = Math.max(1, vw);
  const safeH = Math.max(1, vh);
  const dist = CAMERA_Z - z;
  const vFov = MathUtils.degToRad(CAMERA_FOV);
  const visibleHeight = 2 * Math.tan(vFov / 2) * dist;
  const visibleWidth = visibleHeight * (safeW / safeH);
  const ndcX = (clientX / safeW) * 2 - 1;
  const ndcY = -(clientY / safeH) * 2 + 1;
  return [(ndcX * visibleWidth) / 2, (ndcY * visibleHeight) / 2];
}

function clampScaleToBox(
  desiredScale: number,
  boxW: number,
  boxH: number,
  pxPerUnit: number,
  marginPx = 16
): number {
  const usableW = Math.max(36, boxW - marginPx * 2);
  const usableH = Math.max(36, boxH - marginPx * 2);
  const maxW = usableW / (DROP_NATIVE_WIDTH * pxPerUnit);
  const maxH = usableH / (DROP_NATIVE_HEIGHT * pxPerUnit);
  return Math.max(0.28, Math.min(desiredScale, maxW, maxH));
}

function createStoneGradientTexture(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#EAEAE4');
    grad.addColorStop(0.55, '#E4E3DC');
    grad.addColorStop(1, '#DDDAD3');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 512);
  }
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createCausticTexture(): CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, size, size);

    // Very soft pale forest ambient grounding halo
    const shadowGrad = ctx.createRadialGradient(
      size * 0.5,
      size * 0.52,
      size * 0.08,
      size * 0.5,
      size * 0.52,
      size * 0.46
    );
    shadowGrad.addColorStop(0, 'rgba(71, 87, 76, 0.14)');
    shadowGrad.addColorStop(0.55, 'rgba(71, 87, 76, 0.06)');
    shadowGrad.addColorStop(1, 'rgba(71, 87, 76, 0)');
    ctx.fillStyle = shadowGrad;
    ctx.fillRect(0, 0, size, size);

    // Focused luminous sage-white caustic core refracted through the glass
    const causticGrad = ctx.createRadialGradient(
      size * 0.46,
      size * 0.48,
      size * 0.01,
      size * 0.46,
      size * 0.48,
      size * 0.28
    );
    causticGrad.addColorStop(0, 'rgba(255, 253, 246, 0.92)');
    causticGrad.addColorStop(0.32, 'rgba(220, 236, 227, 0.65)');
    causticGrad.addColorStop(0.68, 'rgba(164, 183, 171, 0.22)');
    causticGrad.addColorStop(1, 'rgba(164, 183, 171, 0)');
    ctx.fillStyle = causticGrad;
    ctx.beginPath();
    ctx.arc(size * 0.46, size * 0.48, size * 0.28, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function ProceduralStudioEnvironment() {
  const { gl, scene, invalidate } = useThree();
  const capturedRef = useRef(false);
  const envRtRef = useRef<WebGLRenderTarget | null>(null);
  const prevEnvRef = useRef<Texture | null>(null);
  const prevIntensityRef = useRef<number>(1);

  const virtualScene = useMemo(() => {
    const s = new Scene();
    // Luminous pale stone-sage environment base so grazing Fresnel edges stay bright glass
    s.background = new Color('#E7ECE8');
    return s;
  }, []);

  useFrame(() => {
    if (capturedRef.current) return;
    capturedRef.current = true;

    const cubeRT = new WebGLCubeRenderTarget(256, {
      type: HalfFloatType,
    });
    const cubeCamera = new CubeCamera(0.1, 100, cubeRT);
    const pmrem = new PMREMGenerator(gl);

    cubeCamera.update(gl, virtualScene);
    const envRT = pmrem.fromCubemap(cubeRT.texture);

    prevEnvRef.current = scene.environment;
    prevIntensityRef.current = scene.environmentIntensity;
    envRtRef.current = envRT;
    scene.environment = envRT.texture;
    scene.environmentIntensity = 1.25;

    cubeRT.dispose();
    pmrem.dispose();
    invalidate();
  });

  useEffect(() => {
    return () => {
      if (envRtRef.current) {
        scene.environment = prevEnvRef.current;
        scene.environmentIntensity = prevIntensityRef.current;
        envRtRef.current.dispose();
        envRtRef.current = null;
      }
      capturedRef.current = false;
    };
  }, [scene]);

  return createPortal(
    <>
      {/* Large warm-white overhead softbox (#FFF7EC, intensity 2) */}
      <Lightformer
        form="rect"
        intensity={2}
        color="#FFF7EC"
        position={[0, 6.2, 2.8]}
        rotation={[Math.PI / 2.5, 0, 0]}
        scale={[13, 9, 1]}
      />
      {/* Soft sage fill panel on the left (#A4B7AB, intensity 1) */}
      <Lightformer
        form="rect"
        intensity={1}
        color="#A4B7AB"
        position={[-6.2, 0.8, 2.2]}
        rotation={[0, Math.PI / 2.2, 0]}
        scale={[9, 9, 1]}
      />
      {/* Thin white specular strip on the right (intensity 3) for crisp glass highlight */}
      <Lightformer
        form="rect"
        intensity={3}
        color="#FFFFFF"
        position={[4.6, 1.5, 4.2]}
        rotation={[0, -Math.PI / 3.2, 0]}
        scale={[1.15, 10, 1]}
      />
    </>,
    virtualScene
  );
}

interface DropMaterialProps {
  color: string;
  attenuationColor: string;
  materialRef?: (mat: Material | null) => void;
}

function DropMaterial({
  color,
  attenuationColor,
  materialRef,
}: DropMaterialProps) {
  return (
    <MeshTransmissionMaterial
      ref={(mat) => materialRef?.(mat as unknown as Material | null)}
      background={TRANSMISSION_BG}
      color={color}
      attenuationColor={attenuationColor}
      attenuationDistance={1.2}
      transmission={1}
      thickness={0.6}
      roughness={0.02}
      ior={1.33}
      chromaticAberration={0.02}
      anisotropicBlur={0.02}
      distortion={0.05}
      distortionScale={0.25}
      temporalDistortion={0.02}
      clearcoat={1}
      clearcoatRoughness={0.02}
      envMapIntensity={1.3}
      samples={6}
      resolution={512}
      transparent
    />
  );
}

const RIPPLE_VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const RIPPLE_FRAGMENT_SHADER = `
  uniform vec3 uColor;
  uniform float uR0;
  uniform float uR1;
  uniform float uR2;
  uniform float uA0;
  uniform float uA1;
  uniform float uA2;
  uniform float uHalfStrokeUv;
  varying vec2 vUv;

  float ringMask(float dist, float radius, float halfStroke) {
    if (radius <= 0.002) return 0.0;
    float d = abs(dist - radius);
    return 1.0 - smoothstep(halfStroke * 0.45, halfStroke * 1.35, d);
  }

  void main() {
    vec2 centered = vUv - vec2(0.5);
    float dist = length(centered);
    float a = 0.0;
    a = max(a, ringMask(dist, uR0, uHalfStrokeUv) * uA0);
    a = max(a, ringMask(dist, uR1, uHalfStrokeUv) * uA1);
    a = max(a, ringMask(dist, uR2, uHalfStrokeUv) * uA2);
    if (a <= 0.004) discard;
    gl_FragColor = vec4(uColor, a);
    #include <colorspace_fragment>
  }
`;

const FINAL_CTA_BACKDROP_VERTEX = `
  void main() {
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FINAL_CTA_BACKDROP_FRAGMENT = `
  uniform vec3 uColor;
  void main() {
    gl_FragColor = vec4(uColor, 1.0);
    #include <colorspace_fragment>
  }
`;

interface SceneContentProps {
  scrollRef: RefObject<ScrollState>;
  sectionRefs: SerenitySectionRefs;
  hoveredCategoryIdRef: RefObject<CategoryCardId | null>;
  isMobile: boolean;
  isSoftwareGl: boolean;
  isPaused: boolean;
  onFinalRippleTrigger: (active: boolean) => void;
  onReady?: () => void;
  invalidateRef: RefObject<(() => void) | null>;
}

function SerenityDropContent({
  scrollRef,
  sectionRefs,
  hoveredCategoryIdRef,
  isMobile,
  isSoftwareGl,
  isPaused,
  onFinalRippleTrigger,
  onReady,
  invalidateRef,
}: SceneContentProps) {
  const { invalidate } = useThree();
  const isPausedRef = useRef(isPaused);
  isPausedRef.current = isPaused;

  // Bind invalidate to parent scroll listeners
  useEffect(() => {
    invalidateRef.current = invalidate;
    invalidate();
    return () => {
      invalidateRef.current = null;
    };
  }, [invalidate, invalidateRef]);

  // Signal ready once mounted and rendered
  const readySignaledRef = useRef(false);

  // Procedural geometries & textures
  const dropGeometry = useMemo(() => createTeardropGeometry(0.48), []);
  const specularHighlightGeometry = useMemo(
    () => new SphereGeometry(0.085, 24, 24),
    []
  );
  const stoneGradientTexture = useMemo(() => createStoneGradientTexture(), []);
  const causticTexture = useMemo(() => createCausticTexture(), []);

  const rippleMaterial = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: {
          uColor: { value: new Color('#A4B7AB') },
          uR0: { value: 0 },
          uR1: { value: 0 },
          uR2: { value: 0 },
          uA0: { value: 0 },
          uA1: { value: 0 },
          uA2: { value: 0 },
          uHalfStrokeUv: { value: 0.005 },
        },
        vertexShader: RIPPLE_VERTEX_SHADER,
        fragmentShader: RIPPLE_FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
      }),
    []
  );

  const finalCtaBackdropMaterial = useMemo(
    () =>
      new ShaderMaterial({
        uniforms: {
          uColor: { value: FINAL_CTA_SCREEN_COLOR.clone() },
        },
        vertexShader: FINAL_CTA_BACKDROP_VERTEX,
        fragmentShader: FINAL_CTA_BACKDROP_FRAGMENT,
        depthWrite: false,
        toneMapped: false,
      }),
    []
  );

  useEffect(() => {
    return () => {
      dropGeometry.dispose();
      specularHighlightGeometry.dispose();
      stoneGradientTexture.dispose();
      causticTexture.dispose();
      rippleMaterial.dispose();
      finalCtaBackdropMaterial.dispose();
    };
  }, [
    dropGeometry,
    specularHighlightGeometry,
    stoneGradientTexture,
    causticTexture,
    rippleMaterial,
    finalCtaBackdropMaterial,
  ]);

  // 3D object refs
  const mainGroupRef = useRef<Group | null>(null);
  const mainMatRef = useRef<Material | null>(null);
  const mainHighlightMatRef = useRef<MeshBasicMaterial | null>(null);
  const causticMeshRef = useRef<Mesh | null>(null);
  const causticMatRef = useRef<MeshBasicMaterial | null>(null);

  const smallGroupRefs = useRef<Array<Group | null>>([null, null, null]);
  const smallMatRefs = useRef<Array<Material | null>>([null, null, null]);
  const smallHighlightMatRefs = useRef<Array<MeshBasicMaterial | null>>([
    null,
    null,
    null,
  ]);
  const smallCausticRefs = useRef<Array<Mesh | null>>([null, null, null]);
  const smallCausticMatRefs = useRef<Array<MeshBasicMaterial | null>>([
    null,
    null,
    null,
  ]);

  const providerRingRef = useRef<Mesh | null>(null);
  const ripplePlaneRef = useRef<Mesh | null>(null);

  // Section-matched backdrop plane refs (exact hex colors, zero tone-mapping shift)
  const explorerBgRef = useRef<Mesh | null>(null);
  const categoriesBgRef = useRef<Mesh | null>(null);
  const providerBgRef = useRef<Mesh | null>(null);
  const vipBgRef = useRef<Mesh | null>(null);
  const finalCtaBgRef = useRef<Mesh | null>(null);

  // Animation state refs (zero allocations in useFrame)
  const mountTimeRef = useRef<number>(performance.now());
  const elapsedRef = useRef<number>(0);
  const pointerTargetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const pointerCurrentRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const hoverLiftRef = useRef<[number, number, number]>([0, 0, 0]);
  const hoverSpinRef = useRef<[number, number, number]>([0, 0, 0]);

  const smoothedMainXRef = useRef<number | null>(null);
  const smoothedMainYRef = useRef<number | null>(null);
  const smoothedMainScaleRef = useRef<number | null>(null);

  // One-time VIP 3-pulse trigger
  const vipPulsedRef = useRef<boolean>(false);
  const vipPulseStartRef = useRef<number | null>(null);

  // Final CTA ripple trigger (uses clamped dt so slow frames never skip the 3 rings)
  const finalRippleActiveRef = useRef<boolean>(false);
  const finalRippleElapsedRef = useRef<number>(0);

  // Cached free-zone layout targets (recomputed on resize & scroll)
  const layoutVersionRef = useRef<number>(0);

  // Desktop pointer tracking (max 4° tilt)
  useEffect(() => {
    if (isMobile) {
      pointerTargetRef.current = { x: 0, y: 0 };
      return;
    }

    const handlePointerMove = (event: PointerEvent) => {
      const nx = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (event.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      pointerTargetRef.current.x = MathUtils.clamp(nx, -1, 1);
      pointerTargetRef.current.y = MathUtils.clamp(ny, -1, 1);
      if (!isPausedRef.current) {
        invalidate();
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, [isMobile, invalidate]);

  // Force recompute & redraw on resize / scroll while active
  useEffect(() => {
    const handleViewportChange = () => {
      layoutVersionRef.current += 1;
      if (!isPausedRef.current) {
        invalidate();
      }
    };
    window.addEventListener('resize', handleViewportChange, { passive: true });
    window.addEventListener('scroll', handleViewportChange, { passive: true });
    return () => {
      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('scroll', handleViewportChange);
    };
  }, [invalidate]);

  // Demand-mode animation loop — completely paused (zero timers/RAFs) when tab is hidden or story sections are off screen
  useEffect(() => {
    if (isPaused) {
      return;
    }

    let rafId = 0;
    let timeoutId = 0;
    let alive = true;

    const schedule = () => {
      if (!alive || isPausedRef.current) return;
      invalidate();
      if (isSoftwareGl) {
        timeoutId = window.setTimeout(() => {
          if (alive && !isPausedRef.current) {
            rafId = requestAnimationFrame(schedule);
          }
        }, 70);
      } else {
        rafId = requestAnimationFrame(schedule);
      }
    };

    rafId = requestAnimationFrame(schedule);
    return () => {
      alive = false;
      cancelAnimationFrame(rafId);
      window.clearTimeout(timeoutId);
    };
  }, [invalidate, isSoftwareGl, isPaused]);

  // Helper to position a backdrop plane at z = -8 matching a section's live DOM rect
  const syncSectionBackdrop = (
    mesh: Mesh | null,
    el: HTMLElement | null,
    vw: number,
    vh: number
  ) => {
    if (!mesh || !el) {
      if (mesh) mesh.visible = false;
      return;
    }
    const rect = el.getBoundingClientRect();
    if (rect.bottom < -40 || rect.top > vh + 40) {
      mesh.visible = false;
      return;
    }
    const z = -8;
    const [, topY] = screenToWorldAtZ(vw * 0.5, rect.top, vw, vh, z);
    const [, bottomY] = screenToWorldAtZ(vw * 0.5, rect.bottom, vw, vh, z);
    const [leftX] = screenToWorldAtZ(0, vh * 0.5, vw, vh, z);
    const [rightX] = screenToWorldAtZ(vw, vh * 0.5, vw, vh, z);
    const planeW = Math.max(1, (rightX - leftX) * 1.06);
    const planeH = Math.max(0.05, topY - bottomY + 0.04);

    mesh.visible = true;
    mesh.position.set(0, (topY + bottomY) * 0.5, z);
    mesh.scale.set(planeW, planeH, 1);
  };

  useFrame((_, rawDelta) => {
    if (!readySignaledRef.current) {
      readySignaledRef.current = true;
      onReady?.();
    }

    const dt = Math.min(rawDelta, 0.05);
    elapsedRef.current += dt;
    const t = elapsedRef.current;
    const nowMs = performance.now();

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const { pxPerUnit } = getViewportWorldSize(vw, vh);

    // 1. Sync section-matched backdrop planes (exact hex colors behind transparent sections)
    syncSectionBackdrop(explorerBgRef.current, sectionRefs.explorer.current, vw, vh);
    syncSectionBackdrop(categoriesBgRef.current, sectionRefs.categories.current, vw, vh);
    syncSectionBackdrop(providerBgRef.current, sectionRefs.provider.current, vw, vh);
    syncSectionBackdrop(vipBgRef.current, sectionRefs.vip.current, vw, vh);
    syncSectionBackdrop(finalCtaBgRef.current, sectionRefs.finalCta.current, vw, vh);

    // 2. Compute live free-zone targets from section DOM rects
    const computeHeroTarget = (): KeyframeTarget => {
      if (isMobile) {
        const stage = sectionRefs.heroMobileStage.current;
        if (stage) {
          const r = stage.getBoundingClientRect();
          const cx = r.left + r.width * 0.5;
          const cy = r.top + r.height * 0.44;
          const [wx, wy] = screenToWorldAtZ(cx, cy, vw, vh, 0);
          return {
            x: wx,
            y: wy,
            scale: clampScaleToBox(0.76, r.width, r.height, pxPerUnit, 26),
            boxW: r.width,
            boxH: r.height,
            screenY: cy,
            inView: r.bottom > 0 && r.top < vh,
          };
        }
      }

      const heroEl = sectionRefs.hero.current;
      const textEl = sectionRefs.heroTextCol.current;
      const rightEl = sectionRefs.heroRightCol.current;
      const h1El = sectionRefs.heroH1.current;

      if (heroEl && textEl && rightEl && h1El) {
        const heroRect = heroEl.getBoundingClientRect();
        const textRect = textEl.getBoundingClientRect();
        const rightRect = rightEl.getBoundingClientRect();
        const h1Rect = h1El.getBoundingClientRect();

        const freeLeft = Math.max(rightRect.left, textRect.right + 28);
        const freeRight = Math.max(freeLeft + 120, rightRect.right - 12);
        const boxW = freeRight - freeLeft;
        const boxH = Math.max(180, heroRect.height - 64);
        const scale = clampScaleToBox(1.38, boxW, boxH, pxPerUnit, 20);
        const halfDropPx = (DROP_NATIVE_HEIGHT * scale * pxPerUnit) * 0.5;

        const cx = (freeLeft + freeRight) * 0.5;
        // Vertically centred on the H1, clamped safely inside the hero band
        const h1CenterY = h1Rect.top + h1Rect.height * 0.5;
        const minCy = heroRect.top + halfDropPx + 24;
        const maxCy = heroRect.bottom - halfDropPx - 28;
        const cy = MathUtils.clamp(
          h1CenterY,
          Math.min(minCy, maxCy),
          Math.max(minCy, maxCy)
        );
        const [wx, wy] = screenToWorldAtZ(cx, cy, vw, vh, 0);

        return {
          x: wx,
          y: wy,
          scale,
          boxW,
          boxH,
          screenY: cy,
          inView: heroRect.bottom > 0 && heroRect.top < vh,
        };
      }

      return {
        x: isMobile ? 0 : 2.3,
        y: isMobile ? 1.4 : 0.2,
        scale: isMobile ? 0.8 : 1.3,
        boxW: 300,
        boxH: 300,
        screenY: vh * 0.4,
        inView: true,
      };
    };

    const computeExplorerTarget = (): KeyframeTarget => {
      if (isMobile) {
        const stage = sectionRefs.explorerMobileStage.current;
        if (stage) {
          const r = stage.getBoundingClientRect();
          const cx = r.left + r.width * 0.5;
          const cy = r.top + r.height * 0.5;
          const [wx, wy] = screenToWorldAtZ(cx, cy, vw, vh, 0);
          return {
            x: wx,
            y: wy,
            scale: clampScaleToBox(0.55, r.width, r.height, pxPerUnit, 14),
            boxW: r.width,
            boxH: r.height,
            screenY: cy,
            inView: r.bottom > 0 && r.top < vh,
          };
        }
      }

      const secEl = sectionRefs.explorer.current;
      const copyEl = sectionRefs.explorerCopy.current;
      const panelEl = sectionRefs.explorerPanel.current;

      if (secEl && copyEl && panelEl) {
        const secRect = secEl.getBoundingClientRect();
        const copyRect = copyEl.getBoundingClientRect();
        const panelRect = panelEl.getBoundingClientRect();

        // Free space strictly to the LEFT of explorer panel and BELOW heading & button
        const freeLeft = copyRect.left;
        const freeRight = panelRect.left - 28;
        const freeTop = copyRect.bottom + 24;
        const freeBottom = Math.min(panelRect.bottom, secRect.bottom - 24);
        const boxW = freeRight - freeLeft;
        const boxH = freeBottom - freeTop;

        if (boxW >= 140 && boxH >= 140) {
          const cx = freeLeft + boxW * 0.5;
          const cy = freeTop + boxH * 0.5;
          const scale = clampScaleToBox(1.05, boxW, boxH, pxPerUnit, 20);
          const [wx, wy] = screenToWorldAtZ(cx, cy, vw, vh, 0);
          return {
            x: wx,
            y: wy,
            scale,
            boxW,
            boxH,
            screenY: cy,
            inView: secRect.bottom > 0 && secRect.top < vh,
          };
        }

        // Fallback: keep small (scale 0.6) in the outer left gutter
        const gutterW = Math.max(80, copyRect.left - 16);
        const cx = Math.max(46, gutterW * 0.5);
        const cy = MathUtils.clamp(
          copyRect.bottom + 40,
          secRect.top + 80,
          secRect.bottom - 80
        );
        const [wx, wy] = screenToWorldAtZ(cx, cy, vw, vh, 0);
        return {
          x: wx,
          y: wy,
          scale: Math.min(0.6, clampScaleToBox(0.6, gutterW, 140, pxPerUnit, 8)),
          boxW: gutterW,
          boxH: 140,
          screenY: cy,
          inView: secRect.bottom > 0 && secRect.top < vh,
        };
      }

      return {
        x: -2.2,
        y: -0.6,
        scale: 0.9,
        boxW: 260,
        boxH: 220,
        screenY: vh * 2,
        inView: false,
      };
    };

    const computeCategoriesTargets = (): {
      center: KeyframeTarget;
      cards: Array<{ x: number; y: number; scale: number }>;
    } => {
      if (isMobile) {
        const stage = sectionRefs.categoriesMobileStage.current;
        if (stage) {
          const r = stage.getBoundingClientRect();
          const cy = r.top + r.height * 0.5;
          const baseScale = clampScaleToBox(
            0.55,
            r.width * 0.28,
            r.height,
            pxPerUnit,
            14
          );
          const cards = [0.24, 0.5, 0.76].map((frac) => {
            const cx = r.left + r.width * frac;
            const [wx, wy] = screenToWorldAtZ(cx, cy, vw, vh, 0);
            return { x: wx, y: wy, scale: baseScale };
          });
          const [centerX, centerY] = screenToWorldAtZ(
            r.left + r.width * 0.5,
            cy,
            vw,
            vh,
            0
          );
          return {
            center: {
              x: centerX,
              y: centerY,
              scale: baseScale,
              boxW: r.width,
              boxH: r.height,
              screenY: cy,
              inView: r.bottom > 0 && r.top < vh,
            },
            cards,
          };
        }
      }

      const secEl = sectionRefs.categories.current;
      const headerEl = sectionRefs.categoriesHeader.current;
      const headerBottom = headerEl ? headerEl.getBoundingClientRect().bottom : 0;
      const secRect = secEl?.getBoundingClientRect();

      const cards = CATEGORY_ORDER.map((id, idx) => {
        const cardEl = sectionRefs.catCards[id]?.current;
        if (!cardEl) {
          return { x: (idx - 1) * 2.4, y: 0.4, scale: 0.62 };
        }
        const rect = cardEl.getBoundingClientRect();
        // Float strictly inside the 180px empty band above each card
        const bandTop = Math.max(headerBottom + 14, rect.top - 172);
        const bandBottom = rect.top - 16;
        const bandH = Math.max(90, bandBottom - bandTop);
        const cx = rect.left + rect.width * 0.5;
        const cy = (bandTop + bandBottom) * 0.5;
        const scale = clampScaleToBox(0.65, rect.width - 28, bandH, pxPerUnit, 10);
        const [wx, wy] = screenToWorldAtZ(cx, cy, vw, vh, 0);
        return { x: wx, y: wy, scale };
      });

      const midCardEl = sectionRefs.catCards['cat-face-body']?.current;
      const midRect = midCardEl?.getBoundingClientRect();
      const screenY = midRect
        ? midRect.top - 90
        : secRect
          ? secRect.top + 180
          : vh * 2;

      return {
        center: {
          x: cards[1].x,
          y: cards[1].y,
          scale: cards[1].scale,
          boxW: vw * 0.8,
          boxH: 180,
          screenY,
          inView: secRect ? secRect.bottom > 0 && secRect.top < vh : false,
        },
        cards,
      };
    };

    const computeProviderTarget = (): KeyframeTarget => {
      if (isMobile) {
        const stage = sectionRefs.providerMobileStage.current;
        if (stage) {
          const r = stage.getBoundingClientRect();
          const cx = r.left + r.width * 0.5;
          const cy = r.top + r.height * 0.46;
          const [wx, wy] = screenToWorldAtZ(cx, cy, vw, vh, 0);
          return {
            x: wx,
            y: wy,
            scale: clampScaleToBox(0.52, r.width, r.height, pxPerUnit, 18),
            boxW: r.width,
            boxH: r.height,
            screenY: cy,
            inView: r.bottom > 0 && r.top < vh,
          };
        }
      }

      const stageEl = sectionRefs.providerStage.current;
      const textEl = sectionRefs.providerTextCol.current;
      const secEl = sectionRefs.provider.current;

      if (stageEl && textEl && secEl) {
        const stageRect = stageEl.getBoundingClientRect();
        const textRect = textEl.getBoundingClientRect();
        const secRect = secEl.getBoundingClientRect();

        const freeLeft = stageRect.left + 12;
        const freeRight = Math.min(stageRect.right - 12, textRect.left - 32);
        const boxW = Math.max(160, freeRight - freeLeft);
        const boxH = Math.max(220, stageRect.height - 24);
        const cx = (freeLeft + freeRight) * 0.5;
        const cy = stageRect.top + stageRect.height * 0.5;
        const scale = clampScaleToBox(1.05, boxW, boxH, pxPerUnit, 44);
        const [wx, wy] = screenToWorldAtZ(cx, cy, vw, vh, 0);
        return {
          x: wx,
          y: wy,
          scale,
          boxW,
          boxH,
          screenY: cy,
          inView: secRect.bottom > 0 && secRect.top < vh,
        };
      }

      return {
        x: -2.2,
        y: 0,
        scale: 1.0,
        boxW: 360,
        boxH: 360,
        screenY: vh * 3,
        inView: false,
      };
    };

    const computeVipTarget = (): KeyframeTarget => {
      if (isMobile) {
        const stage = sectionRefs.vipMobileStage.current;
        if (stage) {
          const r = stage.getBoundingClientRect();
          const cx = r.left + r.width * 0.5;
          const cy = r.top + r.height * 0.5;
          const [wx, wy] = screenToWorldAtZ(cx, cy, vw, vh, 0);
          return {
            x: wx,
            y: wy,
            scale: clampScaleToBox(0.55, r.width, r.height, pxPerUnit, 14),
            boxW: r.width,
            boxH: r.height,
            screenY: cy,
            inView: r.bottom > 0 && r.top < vh,
          };
        }
      }

      const secEl = sectionRefs.vip.current;
      const cardsEl = sectionRefs.vipCards.current;
      const desktopStageEl = sectionRefs.vipDesktopStage.current;

      if (secEl && cardsEl) {
        const secRect = secEl.getBoundingClientRect();
        const cardsRect = cardsEl.getBoundingClientRect();
        const rightMarginW = vw - cardsRect.right - 20;

        // Place in right margin if generous room exists (wide monitors), else above the 3 tier cards
        if (rightMarginW >= 220) {
          const cx = cardsRect.right + rightMarginW * 0.5;
          const cy = cardsRect.top + cardsRect.height * 0.5;
          const scale = clampScaleToBox(
            0.92,
            rightMarginW,
            cardsRect.height,
            pxPerUnit,
            20
          );
          const [wx, wy] = screenToWorldAtZ(cx, cy, vw, vh, 0);
          return {
            x: wx,
            y: wy,
            scale,
            boxW: rightMarginW,
            boxH: cardsRect.height,
            screenY: cy,
            inView: secRect.bottom > 0 && secRect.top < vh,
          };
        }

        if (desktopStageEl) {
          const stageRect = desktopStageEl.getBoundingClientRect();
          const cx = stageRect.left + stageRect.width * 0.5;
          const cy = stageRect.top + stageRect.height * 0.44;
          const scale = clampScaleToBox(
            0.78,
            stageRect.width,
            stageRect.height,
            pxPerUnit,
            24
          );
          const [wx, wy] = screenToWorldAtZ(cx, cy, vw, vh, 0);
          return {
            x: wx,
            y: wy,
            scale,
            boxW: stageRect.width,
            boxH: stageRect.height,
            screenY: cy,
            inView: secRect.bottom > 0 && secRect.top < vh,
          };
        }
      }

      return {
        x: 0,
        y: 0.4,
        scale: 0.85,
        boxW: 300,
        boxH: 160,
        screenY: vh * 4,
        inView: false,
      };
    };

    const computeFinalCtaTarget = (): KeyframeTarget => {
      const stageEl = sectionRefs.finalStage.current;
      const secEl = sectionRefs.finalCta.current;

      if (stageEl && secEl) {
        const r = stageEl.getBoundingClientRect();
        const secRect = secEl.getBoundingClientRect();
        const cx = r.left + r.width * 0.5;
        const cy = r.top + r.height * 0.5;
        const [wx, wy] = screenToWorldAtZ(cx, cy, vw, vh, 0);
        const desired = isMobile ? 0.55 : 0.82;
        return {
          x: wx,
          y: wy,
          scale: clampScaleToBox(desired, r.width, r.height, pxPerUnit, 14),
          boxW: r.width,
          boxH: r.height,
          screenY: cy,
          inView: secRect.bottom > 0 && secRect.top < vh,
        };
      }

      return {
        x: 0,
        y: 0.3,
        scale: isMobile ? 0.55 : 0.8,
        boxW: 260,
        boxH: 150,
        screenY: vh * 5,
        inView: false,
      };
    };

    const heroTarget = computeHeroTarget();
    const explorerTarget = computeExplorerTarget();
    const categoriesData = computeCategoriesTargets();
    const categoriesTarget = categoriesData.center;
    const providerTarget = computeProviderTarget();
    const vipTarget = computeVipTarget();
    const finalTarget = computeFinalCtaTarget();

    // 3. Determine active keyframe weights from live viewport positions
    // Each stage gets dominance 1 when its center is inside the viewport, smoothly handing off
    const stageScore = (target: KeyframeTarget): number => {
      const dist = Math.abs(target.screenY - vh * 0.48);
      const norm = 1 - dist / (vh * 0.82);
      return Math.pow(clamp01(norm), 2.4);
    };

    const rawScores = [
      stageScore(heroTarget),
      stageScore(explorerTarget),
      stageScore(categoriesTarget),
      stageScore(providerTarget),
      stageScore(vipTarget),
      stageScore(finalTarget),
    ];

    const totalScore =
      rawScores[0] +
      rawScores[1] +
      rawScores[2] +
      rawScores[3] +
      rawScores[4] +
      rawScores[5];

    const weights = [0, 0, 0, 0, 0, 0];
    if (totalScore > 0.0001) {
      for (let i = 0; i < 6; i += 1) {
        weights[i] = rawScores[i] / totalScore;
      }
    } else {
      // Between solid intermediate sections: pick the nearest stage vertically
      const targets = [
        heroTarget,
        explorerTarget,
        categoriesTarget,
        providerTarget,
        vipTarget,
        finalTarget,
      ];
      let bestIdx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < 6; i += 1) {
        const d = Math.abs(targets[i].screenY - vh * 0.5);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      weights[bestIdx] = 1;
    }

    const wHero = weights[0];
    const wExplorer = weights[1];
    const wCategories = weights[2];
    const wProvider = weights[3];
    const wVip = weights[4];
    const wFinal = weights[5];

    // 4. Arrival drop-in & squash spring (Hero load only)
    const ageSec = (nowMs - mountTimeRef.current) / 1000;
    let arrivalOffsetY = 0;
    let arrivalSquashY = 1;
    let arrivalSquashXZ = 1;
    if (ageSec < 0.72) {
      const fallT = clamp01(ageSec / 0.72);
      const easeIn = fallT * fallT * fallT;
      arrivalOffsetY = lerp(2.2, 0, easeIn);
    } else if (ageSec < 1.65) {
      const impactSec = ageSec - 0.72;
      const osc = Math.exp(-6.5 * impactSec) * Math.cos(14 * impactSec);
      arrivalSquashY = 1 - 0.14 * osc;
      arrivalSquashXZ = 1 + 0.07 * osc;
    }

    // 5. Smooth pointer tilt (desktop only, max 4 deg)
    const tiltFactor = 1 - Math.exp(-8 * dt);
    pointerCurrentRef.current.x = lerp(
      pointerCurrentRef.current.x,
      isMobile ? 0 : pointerTargetRef.current.x,
      tiltFactor
    );
    pointerCurrentRef.current.y = lerp(
      pointerCurrentRef.current.y,
      isMobile ? 0 : pointerTargetRef.current.y,
      tiltFactor
    );
    const tiltRotY = pointerCurrentRef.current.x * MAX_TILT_RAD;
    const tiltRotX = pointerCurrentRef.current.y * MAX_TILT_RAD;

    // 6. Gentle idle breathing
    const idleRotY = t * 0.15;
    const idleBobY = Math.sin(t * 1.15) * 0.032;
    const wobbleX = 1 + Math.sin(t * 1.4) * 0.012;
    const wobbleZ = 1 - Math.sin(t * 1.4) * 0.012;

    // 7. VIP one-time 3-pulse trigger when VIP is active
    const s = scrollRef.current;
    if (!vipPulsedRef.current && (wVip > 0.65 || s.vip >= 0.45)) {
      vipPulsedRef.current = true;
      vipPulseStartRef.current = nowMs;
    }

    let vipPulseScale = 1;
    if (vipPulseStartRef.current !== null) {
      const elapsedMs = nowMs - vipPulseStartRef.current;
      for (let p = 0; p < 3; p += 1) {
        const start = p * 500;
        const end = start + 300;
        if (elapsedMs >= start && elapsedMs <= end) {
          const u = (elapsedMs - start) / 300;
          vipPulseScale = 1 + 0.08 * Math.sin(u * Math.PI);
          break;
        }
      }
      if (elapsedMs > 1350) {
        vipPulseStartRef.current = null;
      }
    }

    // 8. Final CTA fall & ripple trigger (centered strictly inside finalStage above H2)
    const finalStageEl = sectionRefs.finalStage.current;
    const finalStageRect = finalStageEl?.getBoundingClientRect();
    // Progress 0 as stage enters bottom of screen -> 1 as stage reaches upper-middle
    const finalStageProgress = finalStageRect
      ? clamp01((vh - finalStageRect.top) / Math.max(1, vh * 0.62))
      : s.finalCta;

    const finalFallProgress = smoothstep(0.18, 0.56, finalStageProgress);
    const finalDisappear = smoothstep(0.54, 0.66, finalStageProgress);

    if (finalStageProgress >= 0.56 && !finalRippleActiveRef.current) {
      finalRippleActiveRef.current = true;
      finalRippleElapsedRef.current = 0;
      onFinalRippleTrigger(true);
    } else if (finalStageProgress < 0.35 && finalRippleActiveRef.current) {
      finalRippleActiveRef.current = false;
      finalRippleElapsedRef.current = 0;
      onFinalRippleTrigger(false);
    }

    // 9. Weighted main drop target position & scale
    // During Final CTA fall, drop descends gently into exact finalTarget.y from slightly above
    const finalDropOffset = lerp(0.32, 0, finalFallProgress);
    const finalYWithFall = finalTarget.y + finalDropOffset;

    const targetMainX =
      heroTarget.x * wHero +
      explorerTarget.x * wExplorer +
      categoriesTarget.x * wCategories +
      providerTarget.x * wProvider +
      vipTarget.x * wVip +
      finalTarget.x * wFinal;

    const targetMainY =
      heroTarget.y * wHero +
      explorerTarget.y * wExplorer +
      categoriesTarget.y * wCategories +
      providerTarget.y * wProvider +
      vipTarget.y * wVip +
      finalYWithFall * wFinal;

    const targetMainScale =
      heroTarget.scale * wHero +
      explorerTarget.scale * wExplorer +
      categoriesTarget.scale * wCategories +
      providerTarget.scale * wProvider +
      vipTarget.scale * wVip +
      finalTarget.scale * wFinal;

    // Smooth X/Y/scale tightly so drop never lags over text during fast scroll
    if (
      smoothedMainXRef.current === null ||
      smoothedMainYRef.current === null ||
      smoothedMainScaleRef.current === null
    ) {
      smoothedMainXRef.current = targetMainX;
      smoothedMainYRef.current = targetMainY;
      smoothedMainScaleRef.current = targetMainScale;
    } else {
      smoothedMainXRef.current = MathUtils.damp(
        smoothedMainXRef.current,
        targetMainX,
        24,
        dt
      );
      smoothedMainYRef.current = MathUtils.damp(
        smoothedMainYRef.current,
        targetMainY,
        26,
        dt
      );
      smoothedMainScaleRef.current = MathUtils.damp(
        smoothedMainScaleRef.current,
        targetMainScale,
        22,
        dt
      );
    }

    const mainX = smoothedMainXRef.current;
    const mainY = smoothedMainYRef.current;
    const mainScale = smoothedMainScaleRef.current;

    // Split into 3 category drops ONLY while Categories is active (prevents stray drops overlapping Explorer/Provider)
    const effectiveSplit = smoothstep(0.28, 0.72, wCategories);
    const mainFadeForSplit = 1 - effectiveSplit;
    const mainFadeForFinal = 1 - finalDisappear * wFinal;
    const mainOpacity = clamp01(mainFadeForSplit * mainFadeForFinal);
    const finalMainScale =
      mainScale *
      lerp(1, 0.65, effectiveSplit) *
      vipPulseScale *
      lerp(1, 0.18, finalDisappear * wFinal);

    const dropYPos = mainY + idleBobY + arrivalOffsetY * wHero;

    if (mainGroupRef.current) {
      mainGroupRef.current.visible = mainOpacity > 0.02;
      mainGroupRef.current.position.set(mainX, dropYPos, 0);
      mainGroupRef.current.rotation.set(tiltRotX, idleRotY + tiltRotY, 0);
      mainGroupRef.current.scale.set(
        finalMainScale * wobbleX * arrivalSquashXZ,
        finalMainScale * arrivalSquashY,
        finalMainScale * wobbleZ * arrivalSquashXZ
      );
    }

    if (mainMatRef.current) {
      mainMatRef.current.opacity = mainOpacity;
    }
    if (mainHighlightMatRef.current) {
      mainHighlightMatRef.current.opacity = 0.16 * mainOpacity;
    }

    // 10. Luminous soft caustic beneath the main drop (visible on light sections, fades on dark Final CTA)
    if (causticMeshRef.current && causticMatRef.current) {
      const causticStrength = clamp01(mainOpacity * (1 - wFinal));
      causticMeshRef.current.visible = causticStrength > 0.02;
      const causticOffsetY = (isMobile ? 0.6 : 0.68) * finalMainScale;
      causticMeshRef.current.position.set(
        mainX - 0.03 * finalMainScale,
        dropYPos - causticOffsetY,
        -0.4
      );
      causticMeshRef.current.scale.set(
        1.35 * finalMainScale,
        0.42 * finalMainScale,
        1
      );
      causticMatRef.current.opacity = (isMobile ? 0.62 : 0.78) * causticStrength;
    }

    // 11. Three category-tinted drops (strictly inside the 180px empty band above cards on desktop, or 140px stage on mobile)
    const hoveredId = hoveredCategoryIdRef.current;
    CATEGORY_ORDER.forEach((catId, index) => {
      const group = smallGroupRefs.current[index];
      const mat = smallMatRefs.current[index];
      const highlightMat = smallHighlightMatRefs.current[index];
      const causticMesh = smallCausticRefs.current[index];
      const causticMat = smallCausticMatRefs.current[index];
      if (!group) return;

      const isHovered = !isMobile && hoveredId === catId && effectiveSplit > 0.5;
      hoverLiftRef.current[index] = MathUtils.damp(
        hoverLiftRef.current[index],
        isHovered ? 0.14 : 0,
        10,
        dt
      );
      if (isHovered) {
        hoverSpinRef.current[index] += dt * 1.6;
      }

      const cardTarget = categoriesData.cards[index];
      const posX = lerp(mainX, cardTarget.x, effectiveSplit);
      const posY =
        lerp(mainY, cardTarget.y, effectiveSplit) +
        Math.sin(t * 1.2 + index * 1.7) * 0.025 +
        hoverLiftRef.current[index];
      const currentScale = Math.max(
        0.01,
        cardTarget.scale * lerp(0.55, 1.0, effectiveSplit)
      );
      const smallOpacity = clamp01(effectiveSplit);

      group.visible = smallOpacity > 0.02;
      group.position.set(posX, posY, 0.08);
      group.rotation.set(
        tiltRotX,
        idleRotY + index * 0.8 + hoverSpinRef.current[index] + tiltRotY,
        0
      );
      group.scale.set(
        currentScale * wobbleX,
        currentScale,
        currentScale * wobbleZ
      );

      if (mat) mat.opacity = smallOpacity;
      if (highlightMat) highlightMat.opacity = 0.14 * smallOpacity;

      if (causticMesh && causticMat) {
        causticMesh.visible = smallOpacity > 0.05;
        causticMesh.position.set(
          posX - 0.02 * currentScale,
          posY - 0.68 * currentScale,
          -0.35
        );
        causticMesh.scale.set(1.4 * currentScale, 0.45 * currentScale, 1);
        causticMat.opacity = 0.72 * smallOpacity;
      }
    });

    // 12. Provider thin forest ring (#47574C), clamped strictly inside the empty Provider stage
    if (providerRingRef.current) {
      const ringVisibility = smoothstep(0.25, 0.75, wProvider);
      providerRingRef.current.visible = ringVisibility > 0.02;
      if (ringVisibility > 0.02) {
        const maxRingDiameterPx =
          Math.min(providerTarget.boxW, providerTarget.boxH) - 18;
        const maxRingScale = Math.max(
          0.35,
          maxRingDiameterPx / (2.0 * 0.92 * pxPerUnit)
        );
        const desiredRingScale = isMobile ? 0.56 : 1.08;
        const clampedRingScale =
          Math.min(desiredRingScale, maxRingScale) * ringVisibility;

        providerRingRef.current.position.set(mainX, dropYPos, -0.15);
        providerRingRef.current.scale.setScalar(Math.max(0.001, clampedRingScale));
        providerRingRef.current.rotation.set(
          0.18 + tiltRotX * 0.5,
          t * 0.12 + tiltRotY * 0.5,
          0
        );
      }
    }

    // 13. Final CTA 3 crisp 2px sage ripple rings (opacity 0.8 -> 0), centred strictly at finalTarget (above H2)
    if (ripplePlaneRef.current) {
      const isRippling = finalRippleActiveRef.current && wFinal > 0.15;

      if (!isRippling) {
        ripplePlaneRef.current.visible = false;
      } else {
        finalRippleElapsedRef.current += dt;
        const rippleElapsedMs = finalRippleElapsedRef.current * 1000;
        const ringDurationMs = 1750;
        const staggerMs = 300;
        const totalDurationMs = ringDurationMs + staggerMs * 2;

        if (rippleElapsedMs > totalDurationMs) {
          ripplePlaneRef.current.visible = false;
        } else {
          // Constrain ripple diameter strictly inside the reserved stage ABOVE the H2 so rings never touch H2
          const maxDiameterPx = Math.max(
            96,
            Math.min(vw * 0.72, finalTarget.boxH - 12)
          );
          const planeWorldSize = maxDiameterPx / pxPerUnit;

          ripplePlaneRef.current.visible = true;
          ripplePlaneRef.current.position.set(finalTarget.x, finalTarget.y, 0.2);
          ripplePlaneRef.current.scale.set(planeWorldSize, planeWorldSize, 1);

          // Exact 2px stroke width in UV space (half-stroke = 1px / maxDiameterPx)
          rippleMaterial.uniforms.uHalfStrokeUv.value = 1.0 / maxDiameterPx;

          const rUniforms = ['uR0', 'uR1', 'uR2'] as const;
          const aUniforms = ['uA0', 'uA1', 'uA2'] as const;

          for (let r = 0; r < 3; r += 1) {
            const localMs = rippleElapsedMs - r * staggerMs;
            if (localMs <= 0 || localMs >= ringDurationMs) {
              rippleMaterial.uniforms[rUniforms[r]].value = 0;
              rippleMaterial.uniforms[aUniforms[r]].value = 0;
            } else {
              const p = clamp01(localMs / ringDurationMs);
              const eased = 1 - Math.pow(1 - p, 2.1);
              // Radius in UV space: 0.015 -> 0.48
              rippleMaterial.uniforms[rUniforms[r]].value = lerp(0.015, 0.48, eased);
              // Opacity: 0.8 -> 0.0
              rippleMaterial.uniforms[aUniforms[r]].value = lerp(0.8, 0.0, p);
            }
          }
        }
      }
    }
  });

  return (
    <>
      {/* Real stone scene background so glass never refracts transparent black */}
      <color attach="background" args={['#EAEAE4']} />

      {/* Large soft stone-to-linen gradient backdrop plane far behind the drop */}
      <mesh position={[0, 0, -12]} renderOrder={-10}>
        <planeGeometry args={[48, 32]} />
        <meshBasicMaterial
          map={stoneGradientTexture}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Section-matched exact-hex backdrop planes (toneMapped=false for seamless CSS match) */}
      <mesh ref={explorerBgRef} visible={false} renderOrder={-5}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial color="#FFFFFF" depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh ref={categoriesBgRef} visible={false} renderOrder={-5}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial color="#EAEAE4" depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh ref={providerBgRef} visible={false} renderOrder={-5}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial color="#FFFFFF" depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh ref={vipBgRef} visible={false} renderOrder={-5}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial color="#DDDAD3" depthWrite={false} toneMapped={false} />
      </mesh>
      {/* Final CTA forest backdrop: outputs #EAEAE4 during transmission FBO pass so drop stays bright, #47574C on screen */}
      <mesh
        ref={finalCtaBgRef}
        visible={false}
        renderOrder={-5}
        material={finalCtaBackdropMaterial}
        onBeforeRender={(renderer) => {
          finalCtaBackdropMaterial.uniforms.uColor.value.copy(
            renderer.getRenderTarget() !== null
              ? FINAL_CTA_FBO_COLOR
              : FINAL_CTA_SCREEN_COLOR
          );
        }}
      >
        <planeGeometry args={[1, 1]} />
      </mesh>

      {/* Procedural studio reflections: 3 Lightformer panels, zero external files */}
      <ProceduralStudioEnvironment />

      {/* Clean studio lighting matching the Lightformer panels */}
      <hemisphereLight args={['#FFF7EC', '#EAEAE4', 0.85]} />
      <directionalLight
        position={[3.5, 5.5, 5.0]}
        intensity={1.7}
        color="#FFF7EC"
      />
      <directionalLight
        position={[-4.5, 1.5, 3.0]}
        intensity={0.9}
        color="#A4B7AB"
      />

      {/* Luminous soft caustic beneath the main drop */}
      <mesh ref={causticMeshRef} renderOrder={-2}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial
          ref={causticMatRef}
          map={causticTexture}
          transparent
          opacity={0.85}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Main Serenity Drop */}
      <group ref={mainGroupRef}>
        <mesh geometry={dropGeometry}>
          <DropMaterial
            color="#CFE0D6"
            attenuationColor="#A4B7AB"
            materialRef={(mat) => {
              mainMatRef.current = mat;
            }}
          />
        </mesh>
        {/* Subtle internal luminous glow strictly centered inside the lower belly (never breaks silhouette) */}
        <mesh
          geometry={specularHighlightGeometry}
          position={[0.04, -0.04, 0.08]}
          scale={[0.9, 0.9, 0.6]}
        >
          <meshBasicMaterial
            ref={mainHighlightMatRef}
            color="#FFFFFF"
            transparent
            opacity={0.18}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Three category-tinted drops + their soft caustics */}
      {CATEGORY_ORDER.map((catId, index) => (
        <group key={catId}>
          <mesh
            ref={(el) => {
              smallCausticRefs.current[index] = el;
            }}
            visible={false}
            renderOrder={-2}
          >
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial
              ref={(el) => {
                smallCausticMatRefs.current[index] = el;
              }}
              map={causticTexture}
              transparent
              opacity={0}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
          <group
            ref={(el) => {
              smallGroupRefs.current[index] = el;
            }}
            visible={false}
          >
            <mesh geometry={dropGeometry}>
              <DropMaterial
                color={SMALL_DROP_SURFACE_TINTS[catId]}
                attenuationColor={SMALL_DROP_TINTS[catId]}
                materialRef={(mat) => {
                  smallMatRefs.current[index] = mat;
                }}
              />
            </mesh>
            <mesh
              geometry={specularHighlightGeometry}
              position={[0.04, -0.04, 0.08]}
              scale={[0.9, 0.9, 0.6]}
            >
              <meshBasicMaterial
                ref={(el) => {
                  smallHighlightMatRefs.current[index] = el;
                }}
                color="#FFFFFF"
                transparent
                opacity={0.16}
                depthWrite={false}
                toneMapped={false}
              />
            </mesh>
          </group>
        </group>
      ))}

      {/* Provider thin forest ring */}
      <mesh ref={providerRingRef} visible={false}>
        <torusGeometry args={[0.92, 0.012, 24, 96]} />
        <meshStandardMaterial
          color="#47574C"
          roughness={0.35}
          metalness={0.1}
        />
      </mesh>

      {/* Final CTA 3 crisp 2px sage ripple rings (opacity 0.8 -> 0) */}
      <mesh
        ref={ripplePlaneRef}
        visible={false}
        material={rippleMaterial}
        renderOrder={2}
      >
        <planeGeometry args={[1, 1]} />
      </mesh>
    </>
  );
}

interface TreeShakenCanvasProps {
  frameloop: 'always' | 'demand' | 'never';
  dpr: [number, number] | number;
  children: ReactNode;
}

function TreeShakenCanvas({ frameloop, dpr, children }: TreeShakenCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rootRef = useRef<ReconcilerRoot<HTMLCanvasElement> | null>(null);
  const [size, setSize] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 800,
    top: 0,
    left: 0,
  }));

  useEffect(() => {
    const handleResize = () => {
      setSize({
        width: window.innerWidth,
        height: window.innerHeight,
        top: 0,
        left: 0,
      });
    };
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || size.width <= 0 || size.height <= 0) return;

    if (!rootRef.current) {
      rootRef.current = createRoot(canvas);
    }

    let cancelled = false;
    const currentRoot = rootRef.current;

    void currentRoot
      .configure({
        frameloop,
        dpr,
        size,
        camera: {
          fov: CAMERA_FOV,
          position: [0, 0, CAMERA_Z],
          near: 0.1,
          far: 50,
        },
        gl: {
          alpha: false,
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        },
      })
      .then(() => {
        if (!cancelled && rootRef.current === currentRoot) {
          currentRoot.render(children);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [frameloop, dpr, size, children]);

  useEffect(() => {
    return () => {
      const current = rootRef.current;
      rootRef.current = null;
      current?.unmount();
    };
  }, []);

  return <canvas ref={canvasRef} className="block h-full w-full" />;
}

export default function SerenityDropScene({
  sectionRefs,
  hoveredCategoryId,
  isMobile,
  isSoftwareGl,
  onFinalRippleTrigger,
  onReady,
}: SerenityDropSceneProps) {
  const invalidateRef = useRef<(() => void) | null>(null);
  const hoveredCategoryIdRef = useRef<CategoryCardId | null>(hoveredCategoryId);
  hoveredCategoryIdRef.current = hoveredCategoryId;

  const [isTabHidden, setIsTabHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );
  const [anyStoryInView, setAnyStoryInView] = useState<boolean>(true);
  const isPaused = isTabHidden || !anyStoryInView;
  const isPausedRef = useRef(isPaused);
  isPausedRef.current = isPaused;

  // Pause when tab is hidden
  useEffect(() => {
    const handleVisibility = () => {
      setIsTabHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () =>
      document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  // Pause when hero and all 5 story sections are off screen
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') {
      setAnyStoryInView(true);
      return;
    }

    const targets = [
      sectionRefs.hero.current,
      sectionRefs.explorer.current,
      sectionRefs.categories.current,
      sectionRefs.provider.current,
      sectionRefs.vip.current,
      sectionRefs.finalCta.current,
    ].filter((el): el is HTMLElement => el !== null);

    if (targets.length === 0) {
      setAnyStoryInView(true);
      return;
    }

    const visibleSet = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visibleSet.add(entry.target);
          } else {
            visibleSet.delete(entry.target);
          }
        }
        setAnyStoryInView(visibleSet.size > 0);
      },
      { rootMargin: '120px 0px' }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [sectionRefs]);

  const scrollRef = useRef<ScrollState>({
    hero: 0,
    explorer: 0,
    categories: 0,
    provider: 0,
    vip: 0,
    finalCta: 0,
  });

  // Motion useScroll bound to each Home section ref, smoothed with useSpring(80, 20)
  const { scrollYProgress: heroRaw } = useScroll({
    target: sectionRefs.hero,
    offset: ['start start', 'end start'],
  });
  const { scrollYProgress: explorerRaw } = useScroll({
    target: sectionRefs.explorer,
    offset: ['start end', 'end start'],
  });
  const { scrollYProgress: categoriesRaw } = useScroll({
    target: sectionRefs.categories,
    offset: ['start end', 'end start'],
  });
  const { scrollYProgress: providerRaw } = useScroll({
    target: sectionRefs.provider,
    offset: ['start end', 'end start'],
  });
  const { scrollYProgress: vipRaw } = useScroll({
    target: sectionRefs.vip,
    offset: ['start end', 'end start'],
  });
  const { scrollYProgress: finalCtaRaw } = useScroll({
    target: sectionRefs.finalCta,
    offset: ['start end', 'end end'],
  });

  const heroSpring = useSpring(heroRaw, SPRING_CONFIG);
  const explorerSpring = useSpring(explorerRaw, SPRING_CONFIG);
  const categoriesSpring = useSpring(categoriesRaw, SPRING_CONFIG);
  const providerSpring = useSpring(providerRaw, SPRING_CONFIG);
  const vipSpring = useSpring(vipRaw, SPRING_CONFIG);
  const finalCtaSpring = useSpring(finalCtaRaw, SPRING_CONFIG);

  useEffect(() => {
    const syncAndInvalidate = () => {
      if (!isPausedRef.current) {
        invalidateRef.current?.();
      }
    };

    const unsubs = [
      heroSpring.on('change', (v) => {
        scrollRef.current.hero = v;
        syncAndInvalidate();
      }),
      explorerSpring.on('change', (v) => {
        scrollRef.current.explorer = v;
        syncAndInvalidate();
      }),
      categoriesSpring.on('change', (v) => {
        scrollRef.current.categories = v;
        syncAndInvalidate();
      }),
      providerSpring.on('change', (v) => {
        scrollRef.current.provider = v;
        syncAndInvalidate();
      }),
      vipSpring.on('change', (v) => {
        scrollRef.current.vip = v;
        syncAndInvalidate();
      }),
      finalCtaSpring.on('change', (v) => {
        scrollRef.current.finalCta = v;
        syncAndInvalidate();
      }),
    ];

    return () => {
      unsubs.forEach((unsub) => unsub());
    };
  }, [
    heroSpring,
    explorerSpring,
    categoriesSpring,
    providerSpring,
    vipSpring,
    finalCtaSpring,
  ]);

  const dpr: [number, number] | number = isSoftwareGl
    ? 1
    : isMobile
      ? [1, 1.5]
      : [1, 1.75];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    >
      <TreeShakenCanvas frameloop={isPaused ? 'never' : 'demand'} dpr={dpr}>
        <SerenityDropContent
          scrollRef={scrollRef}
          sectionRefs={sectionRefs}
          hoveredCategoryIdRef={hoveredCategoryIdRef}
          isMobile={isMobile}
          isSoftwareGl={isSoftwareGl}
          isPaused={isPaused}
          onFinalRippleTrigger={onFinalRippleTrigger}
          onReady={onReady}
          invalidateRef={invalidateRef}
        />
      </TreeShakenCanvas>
    </div>
  );
}
