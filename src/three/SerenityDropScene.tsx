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
  InstancedMesh,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  Plane,
  PlaneGeometry,
  PMREMGenerator,
  Raycaster,
  Scene,
  setConsoleFunction,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  Vector2,
  Vector3,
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
import { useScroll, useSpring, type MotionValue } from 'motion/react';
import { createTeardropGeometry } from './dropGeometry';
import {
  createCrownDropletSpecs,
  createReboundColumnGeometry,
  createReboundColumnMaterial,
  createSerumPoolGeometry,
  createSerumPoolMaterial,
  MAX_POINTER_RIPPLES,
  MAX_SECONDARY_RIPPLES,
} from './serumPool';

extend({
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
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
  heroSticky: RefObject<HTMLElement | null>;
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
  vipHeading: RefObject<HTMLElement | null>;
  vipCards: RefObject<HTMLElement | null>;
  vipMobileStage: RefObject<HTMLElement | null>;

  location: RefObject<HTMLElement | null>;
  finalCta: RefObject<HTMLElement | null>;
  finalApproachStage: RefObject<HTMLElement | null>;
}

export interface PoolPointerEvent {
  clientX: number;
  clientY: number;
  isTap: boolean;
}

export type PoolPointerHandlerRef = RefObject<
  ((event: PoolPointerEvent) => void) | null
>;

export interface SerenityDropSceneProps {
  sectionRefs: SerenitySectionRefs;
  heroProgress?: MotionValue<number>;
  poolPointerHandlerRef?: PoolPointerHandlerRef;
  hoveredCategoryId: CategoryCardId | null;
  isMobile: boolean;
  isPhone: boolean;
  isSoftwareGl: boolean;
  staticHeroOnly?: boolean;
  finalLandingRunId: number;
  finalLandingArmed: boolean;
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
const _splashDummy = new Object3D();
const _poolRaycaster = new Raycaster();
const _poolNdc = new Vector2();
const _poolHitWorld = new Vector3();
const _poolUpNormal = new Vector3(0, 1, 0);
const _poolPlane = new Plane(_poolUpNormal, 1.24);
const POINTER_RIPPLE_COOLDOWN_MS = 120;
const POINTER_RIPPLE_DURATION_SEC = 1.5;
const POINTER_RIPPLE_AMPLITUDE = 0.03;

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

    // Soft contact shadow core + pale forest ambient grounding halo
    const shadowGrad = ctx.createRadialGradient(
      size * 0.5,
      size * 0.52,
      size * 0.04,
      size * 0.5,
      size * 0.52,
      size * 0.46
    );
    shadowGrad.addColorStop(0, 'rgba(71, 87, 76, 0.22)');
    shadowGrad.addColorStop(0.42, 'rgba(71, 87, 76, 0.10)');
    shadowGrad.addColorStop(0.75, 'rgba(71, 87, 76, 0.03)');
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
      size * 0.26
    );
    causticGrad.addColorStop(0, 'rgba(255, 253, 246, 0.86)');
    causticGrad.addColorStop(0.32, 'rgba(220, 236, 227, 0.58)');
    causticGrad.addColorStop(0.68, 'rgba(164, 183, 171, 0.18)');
    causticGrad.addColorStop(1, 'rgba(164, 183, 171, 0)');
    ctx.fillStyle = causticGrad;
    ctx.beginPath();
    ctx.arc(size * 0.46, size * 0.48, size * 0.26, 0, Math.PI * 2);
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
  usePhysicalMaterial: boolean;
  isSoftwareGl: boolean;
  materialRef?: (mat: Material | null) => void;
}

function DropMaterial({
  color,
  attenuationColor,
  usePhysicalMaterial,
  isSoftwareGl,
  materialRef,
}: DropMaterialProps) {
  // Below 768px use MeshPhysicalMaterial (much lighter on mobile GPUs while keeping bright sage glass look)
  if (usePhysicalMaterial) {
    return (
      <meshPhysicalMaterial
        ref={(mat) => materialRef?.(mat as unknown as Material | null)}
        color={color}
        attenuationColor={attenuationColor}
        attenuationDistance={1.2}
        transmission={0.95}
        roughness={0.08}
        thickness={0.6}
        ior={1.33}
        clearcoat={1}
        clearcoatRoughness={0.04}
        envMapIntensity={1.3}
        transparent
      />
    );
  }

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
      samples={isSoftwareGl ? 2 : 6}
      resolution={isSoftwareGl ? 192 : 512}
      transparent
    />
  );
}

interface SceneContentProps {
  scrollRef: RefObject<ScrollState>;
  heroPRef: RefObject<number>;
  poolPointerHandlerRef?: PoolPointerHandlerRef;
  sectionRefs: SerenitySectionRefs;
  hoveredCategoryIdRef: RefObject<CategoryCardId | null>;
  isMobile: boolean;
  isPhone: boolean;
  usePhysicalMaterial: boolean;
  isSoftwareGl: boolean;
  staticHeroOnly: boolean;
  isPaused: boolean;
  finalLandingRunId: number;
  finalLandingArmed: boolean;
  onReady?: () => void;
  invalidateRef: RefObject<(() => void) | null>;
}

function SerenityDropContent({
  scrollRef,
  heroPRef,
  poolPointerHandlerRef,
  sectionRefs,
  hoveredCategoryIdRef,
  isMobile,
  isPhone,
  usePhysicalMaterial,
  isSoftwareGl,
  staticHeroOnly,
  isPaused,
  finalLandingRunId,
  finalLandingArmed,
  onReady,
  invalidateRef,
}: SceneContentProps) {
  const { invalidate, camera, gl, size: canvasSize } = useThree();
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
  const dropletSphereGeometry = useMemo(
    () => new SphereGeometry(1, 14, 14),
    []
  );
  const serumPoolGeometry = useMemo(
    () => createSerumPoolGeometry(isPhone, isSoftwareGl),
    [isPhone, isSoftwareGl]
  );
  const reboundColumnGeometry = useMemo(
    () => createReboundColumnGeometry(),
    []
  );
  const crownDropletSpecs = useMemo(
    () => createCrownDropletSpecs(isPhone ? 8 : 14),
    [isPhone]
  );
  const { material: serumPoolMaterial, uniforms: serumPoolUniforms } = useMemo(
    () => createSerumPoolMaterial(isSoftwareGl),
    [isSoftwareGl]
  );
  const { material: reboundColumnMaterial, pinchUniform: reboundPinchUniform } =
    useMemo(() => createReboundColumnMaterial(isSoftwareGl), [isSoftwareGl]);
  const crownDropletMaterial = useMemo(
    () =>
      new MeshPhysicalMaterial({
        color: new Color(isSoftwareGl ? '#97B0A2' : '#CFE0D6'),
        roughness: 0.04,
        metalness: 0,
        clearcoat: 1,
        clearcoatRoughness: 0.03,
        transmission: isSoftwareGl ? 0 : 0.92,
        thickness: 0.35,
        ior: 1.33,
        attenuationColor: new Color('#7E998B'),
        attenuationDistance: 0.8,
        envMapIntensity: isSoftwareGl ? 0.92 : 1.35,
        transparent: true,
        opacity: isSoftwareGl ? 0.9 : 1.0,
      }),
    [isSoftwareGl]
  );
  const stoneGradientTexture = useMemo(() => createStoneGradientTexture(), []);
  const causticTexture = useMemo(() => createCausticTexture(), []);

  useEffect(() => {
    return () => {
      dropGeometry.dispose();
      specularHighlightGeometry.dispose();
      dropletSphereGeometry.dispose();
      reboundColumnGeometry.dispose();
      stoneGradientTexture.dispose();
      causticTexture.dispose();
    };
  }, [
    dropGeometry,
    specularHighlightGeometry,
    dropletSphereGeometry,
    reboundColumnGeometry,
    stoneGradientTexture,
    causticTexture,
  ]);

  useEffect(() => {
    return () => {
      serumPoolGeometry.dispose();
    };
  }, [serumPoolGeometry]);

  useEffect(() => {
    return () => {
      serumPoolMaterial.dispose();
      reboundColumnMaterial.dispose();
      crownDropletMaterial.dispose();
    };
  }, [serumPoolMaterial, reboundColumnMaterial, crownDropletMaterial]);

  // 3D object refs
  const mainGroupRef = useRef<Group | null>(null);
  const mainMatRef = useRef<Material | null>(null);
  const mainHighlightMatRef = useRef<MeshBasicMaterial | null>(null);
  const reflectionGroupRef = useRef<Group | null>(null);
  const reflectionMatRef = useRef<MeshBasicMaterial | null>(null);
  const serumPoolMeshRef = useRef<Mesh | null>(null);
  const crownSplashRef = useRef<InstancedMesh | null>(null);
  const reboundColumnRef = useRef<Mesh | null>(null);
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

  // Section-matched backdrop plane refs (exact hex colors, zero tone-mapping shift)
  const explorerBgRef = useRef<Mesh | null>(null);
  const categoriesBgRef = useRef<Mesh | null>(null);
  const providerBgRef = useRef<Mesh | null>(null);
  const vipBgRef = useRef<Mesh | null>(null);
  const locationBgRef = useRef<Mesh | null>(null);

  // Animation state refs (zero allocations in useFrame)
  const elapsedRef = useRef<number>(0);
  const pointerTargetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const pointerCurrentRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const hoverLiftRef = useRef<[number, number, number]>([0, 0, 0]);
  const hoverSpinRef = useRef<[number, number, number]>([0, 0, 0]);

  const smoothedMainXRef = useRef<number | null>(null);
  const smoothedMainYRef = useRef<number | null>(null);
  const smoothedMainScaleRef = useRef<number | null>(null);

  // Provider ring 700ms draw-in state
  const providerRingStartRef = useRef<number | null>(null);

  // One-time VIP 3-pulse trigger
  const vipPulsedRef = useRef<boolean>(false);
  const vipPulseStartRef = useRef<number | null>(null);

  // Final CTA 500ms fall-and-fade state (synced with HomePage 40% trigger)
  const lastLandingRunIdRef = useRef<number>(finalLandingRunId);
  const finalFallStartMsRef = useRef<number | null>(null);
  const finalLandedRef = useRef<boolean>(!finalLandingArmed && finalLandingRunId > 0);

  useEffect(() => {
    if (finalLandingRunId > lastLandingRunIdRef.current) {
      lastLandingRunIdRef.current = finalLandingRunId;
      finalFallStartMsRef.current = performance.now();
      finalLandedRef.current = false;
      invalidate();
    }
  }, [finalLandingRunId, invalidate]);

  useEffect(() => {
    if (finalLandingArmed) {
      finalFallStartMsRef.current = null;
      finalLandedRef.current = false;
      invalidate();
    }
  }, [finalLandingArmed, invalidate]);

  // Cached free-zone layout targets (recomputed on resize & scroll)
  const layoutVersionRef = useRef<number>(0);

  // Interactive pointer / tap ripple ring buffer (last 8 ripples, zero per-event allocations)
  const ptrRippleSlotsRef = useRef<
    Array<{ x: number; y: number; startMs: number; active: boolean }>
  >(
    Array.from({ length: MAX_POINTER_RIPPLES }, () => ({
      x: 0,
      y: 0,
      startMs: -10000,
      active: false,
    }))
  );
  const ptrRippleNextIdxRef = useRef<number>(0);
  const lastPtrRippleMsRef = useRef<number>(-1000);
  const poolLayoutRef = useRef<{
    poolY: number;
    poolCenterZ: number;
    visible: boolean;
  }>({
    poolY: isPhone ? -1.78 : -1.24,
    poolCenterZ: isPhone ? 0.65 : 0.95,
    visible: true,
  });

  // Register transparent-overlay pointer raycaster (disabled completely under reduced motion)
  useEffect(() => {
    if (!poolPointerHandlerRef) return;
    if (staticHeroOnly) {
      poolPointerHandlerRef.current = null;
      return;
    }

    poolPointerHandlerRef.current = (ev: PoolPointerEvent) => {
      if (isPausedRef.current || !poolLayoutRef.current.visible) return;
      const nowMs = performance.now();
      const cooldown = ev.isTap ? 40 : POINTER_RIPPLE_COOLDOWN_MS;
      if (nowMs - lastPtrRippleMsRef.current < cooldown) return;

      const vw = Math.max(1, window.innerWidth);
      const vh = Math.max(1, window.innerHeight);
      _poolNdc.set((ev.clientX / vw) * 2 - 1, -(ev.clientY / vh) * 2 + 1);
      _poolPlane.set(_poolUpNormal, -poolLayoutRef.current.poolY);

      camera.updateMatrixWorld();
      _poolRaycaster.setFromCamera(_poolNdc, camera);
      if (!_poolRaycaster.ray.intersectPlane(_poolPlane, _poolHitWorld)) {
        return;
      }

      const localX = _poolHitWorld.x;
      const localY = -(_poolHitWorld.z - poolLayoutRef.current.poolCenterZ);
      // Stay within the 14 x 8 pool plane bounds
      if (Math.abs(localX) > 6.8 || localY < -3.85 || localY > 3.7) {
        return;
      }

      const slot = ptrRippleSlotsRef.current[ptrRippleNextIdxRef.current];
      slot.x = localX;
      slot.y = localY;
      slot.startMs = nowMs;
      slot.active = true;
      ptrRippleNextIdxRef.current =
        (ptrRippleNextIdxRef.current + 1) % MAX_POINTER_RIPPLES;
      lastPtrRippleMsRef.current = nowMs;

      if (!isSoftwareGl) {
        invalidate();
      }
    };

    return () => {
      poolPointerHandlerRef.current = null;
    };
  }, [poolPointerHandlerRef, staticHeroOnly, camera, isSoftwareGl, invalidate]);

  // Desktop pointer tracking (max 4° tilt; disabled on phone or reduced motion)
  useEffect(() => {
    if (isMobile || staticHeroOnly) {
      pointerTargetRef.current = { x: 0, y: 0 };
      return;
    }

    const handlePointerMove = (event: PointerEvent) => {
      const nx = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (event.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      pointerTargetRef.current.x = MathUtils.clamp(nx, -1, 1);
      pointerTargetRef.current.y = MathUtils.clamp(ny, -1, 1);
      if (!isPausedRef.current && !isSoftwareGl) {
        invalidate();
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, [isMobile, staticHeroOnly, isSoftwareGl, invalidate]);

  // Force recompute & redraw on resize / scroll while active
  useEffect(() => {
    const handleViewportChange = () => {
      layoutVersionRef.current += 1;
      if (!isPausedRef.current) {
        invalidate();
      }
    };
    window.addEventListener('resize', handleViewportChange, { passive: true });
    if (!staticHeroOnly) {
      window.addEventListener('scroll', handleViewportChange, { passive: true });
    }
    return () => {
      window.removeEventListener('resize', handleViewportChange);
      if (!staticHeroOnly) {
        window.removeEventListener('scroll', handleViewportChange);
      }
    };
  }, [staticHeroOnly, invalidate]);

  // Demand-mode animation loop — skipped completely for staticHeroOnly (1 single frame);
  // paused when tab is hidden or story sections are off screen;
  // paced via WebGL2 fenceSync on software WebGL so CPU rendering never piles up frames
  useEffect(() => {
    if (isPaused || staticHeroOnly) {
      return;
    }

    let rafId = 0;
    let timeoutId = 0;
    let alive = true;

    const afterDraw = (cb: () => void) => {
      const ctx = gl.getContext() as WebGL2RenderingContext | null;
      if (!ctx || typeof ctx.fenceSync !== 'function') {
        timeoutId = window.setTimeout(cb, 120);
        return;
      }
      const sync = ctx.fenceSync(ctx.SYNC_GPU_COMMANDS_COMPLETE, 0);
      ctx.flush();
      const poll = () => {
        if (!alive || isPausedRef.current) {
          if (sync) ctx.deleteSync(sync);
          return;
        }
        const status = sync
          ? ctx.getSyncParameter(sync, ctx.SYNC_STATUS)
          : ctx.SIGNALED;
        if (status === ctx.UNSIGNALED) {
          timeoutId = window.setTimeout(poll, 8);
        } else {
          if (sync) ctx.deleteSync(sync);
          timeoutId = window.setTimeout(cb, 110);
        }
      };
      timeoutId = window.setTimeout(poll, 8);
    };

    const schedule = () => {
      if (!alive || isPausedRef.current) return;
      invalidate();
      if (isSoftwareGl) {
        rafId = requestAnimationFrame(() => {
          if (!alive || isPausedRef.current) return;
          afterDraw(() => {
            if (alive && !isPausedRef.current) {
              rafId = requestAnimationFrame(schedule);
            }
          });
        });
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
  }, [invalidate, gl, isSoftwareGl, isPaused]);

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

  const crownDummy = useMemo(() => new Object3D(), []);

  useFrame((_, rawDelta) => {
    if (!readySignaledRef.current) {
      readySignaledRef.current = true;
      onReady?.();
    }

    const dt = Math.min(rawDelta, 0.05);
    if (!staticHeroOnly) {
      elapsedRef.current += dt;
    }
    const t = elapsedRef.current;
    const nowMs = performance.now();

    const vw = staticHeroOnly ? canvasSize.width || window.innerWidth : window.innerWidth;
    const vh = staticHeroOnly ? canvasSize.height || window.innerHeight : window.innerHeight;
    const aspect = vw / Math.max(1, vh);
    const { pxPerUnit } = getViewportWorldSize(vw, vh);

    // Compute hero pool geometry & impact coordinates (desktop right ~65%, phone lower half cleanly below text)
    const fovHalfTan = Math.tan(MathUtils.degToRad(CAMERA_FOV * 0.5));
    const poolY = isPhone ? -1.78 : -1.24;
    const poolCenterZ = isPhone ? 0.65 : 0.95;
    const impactZ = isPhone ? 0.45 : 0.55;
    const impactX = isPhone
      ? 0
      : MathUtils.clamp(0.32 * 9.2 * fovHalfTan * aspect, 0.95, 1.85);
    const holdY = isPhone ? -1.04 : 0.24;
    const heroDropScale = isPhone
      ? 0.54
      : vw >= 1280
        ? 1.24
        : isMobile
          ? 0.92
          : 1.08;

    // Local pool plane coordinates of the impact point (plane rotated -PI/2 on X maps local +Y -> world -Z)
    const impactLocalX = impactX;
    const impactLocalY = -(impactZ - poolCenterZ);

    // --- REDUCED-MOTION STILL FRAME (normal-height hero, drop resting over calm pool with 1 soft ring) ---
    if (staticHeroOnly) {
      const staticPitch = MathUtils.degToRad(18);
      camera.position.set(
        0,
        Math.sin(staticPitch) * CAMERA_Z,
        Math.cos(staticPitch) * CAMERA_Z
      );
      camera.lookAt(0, 0, 0);

      if (explorerBgRef.current) explorerBgRef.current.visible = false;
      if (categoriesBgRef.current) categoriesBgRef.current.visible = false;
      if (providerBgRef.current) providerBgRef.current.visible = false;
      if (vipBgRef.current) vipBgRef.current.visible = false;
      if (locationBgRef.current) locationBgRef.current.visible = false;
      if (causticMeshRef.current) causticMeshRef.current.visible = false;
      if (providerRingRef.current) providerRingRef.current.visible = false;
      if (crownSplashRef.current) crownSplashRef.current.visible = false;
      if (reboundColumnRef.current) reboundColumnRef.current.visible = false;
      smallGroupRefs.current.forEach((g) => {
        if (g) g.visible = false;
      });
      smallCausticRefs.current.forEach((c) => {
        if (c) c.visible = false;
      });

      if (serumPoolMeshRef.current) {
        serumPoolMeshRef.current.visible = true;
        serumPoolMeshRef.current.position.set(0, poolY, poolCenterZ);
        serumPoolUniforms.uImpactCenter.value.set(impactLocalX, impactLocalY);
        serumPoolUniforms.uRippleT.value = 0;
        serumPoolUniforms.uIdleT.value = 0;
        serumPoolUniforms.uIdleAmp.value = 0;
        serumPoolUniforms.uPoolOpacity.value = 1;
        serumPoolUniforms.uStaticRingMode.value = 1;
        serumPoolUniforms.uHasSecRipples.value = 0;
        serumPoolUniforms.uHasPtrRipples.value = 0;
        for (let i = 0; i < MAX_SECONDARY_RIPPLES; i += 1) {
          serumPoolUniforms.uSecRipples.value[i].set(0, 0, -1, 0);
        }
        for (let i = 0; i < MAX_POINTER_RIPPLES; i += 1) {
          serumPoolUniforms.uPtrRipples.value[i].set(0, 0, -1, 0);
        }
      }

      if (mainGroupRef.current) {
        mainGroupRef.current.visible = true;
        mainGroupRef.current.position.set(impactX, holdY, impactZ);
        mainGroupRef.current.rotation.set(0, 0.25, 0);
        mainGroupRef.current.scale.setScalar(heroDropScale);
      }
      if (mainMatRef.current) {
        mainMatRef.current.opacity = 1;
      }
      if (mainHighlightMatRef.current) {
        mainHighlightMatRef.current.opacity = 0.16;
      }

      if (reflectionGroupRef.current && reflectionMatRef.current) {
        reflectionGroupRef.current.visible = true;
        reflectionGroupRef.current.position.set(
          impactX,
          2 * poolY - holdY,
          impactZ
        );
        reflectionGroupRef.current.rotation.set(0, 0.25, 0);
        reflectionGroupRef.current.scale.set(
          heroDropScale * 0.94,
          -heroDropScale * 0.78,
          heroDropScale * 0.94
        );
        reflectionMatRef.current.opacity = 0.22;
      }
      return;
    }

    // --- FULL SCROLL-DRIVEN STORY ---
    const p = clamp01(heroPRef.current);

    // 1. Sync section-matched backdrop planes (exact hex colors behind transparent sections)
    syncSectionBackdrop(explorerBgRef.current, sectionRefs.explorer.current, vw, vh);
    syncSectionBackdrop(categoriesBgRef.current, sectionRefs.categories.current, vw, vh);
    syncSectionBackdrop(providerBgRef.current, sectionRefs.provider.current, vw, vh);
    syncSectionBackdrop(vipBgRef.current, sectionRefs.vip.current, vw, vh);
    syncSectionBackdrop(locationBgRef.current, sectionRefs.location.current, vw, vh);

    // 2. Compute live free-zone targets from section DOM rects
    const computeHeroTarget = (): KeyframeTarget => {
      const stickyEl = sectionRefs.heroSticky.current ?? sectionRefs.hero.current;
      const stickyRect = stickyEl?.getBoundingClientRect();
      const inView = stickyRect
        ? stickyRect.bottom > -80 && stickyRect.top < vh + 80
        : true;
      const screenY = stickyRect
        ? stickyRect.top + stickyRect.height * 0.5
        : vh * 0.5;

      // Story hand-off position at p = 0.85..1.00 (z = 0, camera level)
      const targetCx = isPhone ? vw * 0.5 : vw * 0.68;
      const targetCy = isPhone ? vh * 0.62 : vh * 0.45;
      const [wx, wy] = screenToWorldAtZ(targetCx, targetCy, vw, vh, 0);
      return {
        x: wx,
        y: wy,
        scale: heroDropScale,
        boxW: isPhone ? vw * 0.8 : vw * 0.42,
        boxH: vh * 0.6,
        screenY,
        inView,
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
            scale: clampScaleToBox(0.7, r.width, r.height, pxPerUnit, 14),
            boxW: r.width,
            boxH: r.height,
            screenY: cy,
            inView: r.bottom > 0 && r.top < vh,
          };
        }
      }

      const secEl = sectionRefs.vip.current;
      const headingEl = sectionRefs.vipHeading.current ?? sectionRefs.vipHeader.current;
      const cardsEl = sectionRefs.vipCards.current;

      if (secEl && headingEl && cardsEl) {
        const secRect = secEl.getBoundingClientRect();
        const headingRect = headingEl.getBoundingClientRect();
        const cardsRect = cardsEl.getBoundingClientRect();

        const CLEAR_PX = 48;
        const availRightPx = vw - headingRect.right - CLEAR_PX * 2;
        const availVertPx = cardsRect.top - secRect.top - CLEAR_PX * 2;
        const maxScaleW =
          availRightPx > 0
            ? availRightPx / (DROP_NATIVE_WIDTH * pxPerUnit)
            : 0.45;
        const maxScaleH =
          availVertPx > 0
            ? availVertPx / (DROP_NATIVE_HEIGHT * pxPerUnit)
            : 0.7;
        const scale = Math.max(0.35, Math.min(0.7, maxScaleW, maxScaleH));

        const halfW = (DROP_NATIVE_WIDTH * scale * pxPerUnit) * 0.5;
        const halfH = (DROP_NATIVE_HEIGHT * scale * pxPerUnit) * 0.5;

        const minCx = headingRect.right + CLEAR_PX + halfW;
        const maxCxContainer = Math.min(vw - CLEAR_PX, cardsRect.right) - halfW;
        const maxCxViewport = vw - CLEAR_PX - halfW;
        const cx =
          maxCxContainer >= minCx
            ? minCx + Math.min(48, (maxCxContainer - minCx) * 0.5)
            : Math.min(minCx, maxCxViewport);

        const headingCenterY = headingRect.top + headingRect.height * 0.5;
        const minCy = secRect.top + CLEAR_PX + halfH;
        const maxCy = cardsRect.top - CLEAR_PX - halfH;
        const cy =
          maxCy >= minCy
            ? MathUtils.clamp(headingCenterY, minCy, maxCy)
            : headingCenterY;

        const [wx, wy] = screenToWorldAtZ(cx, cy, vw, vh, 0);
        return {
          x: wx,
          y: wy,
          scale,
          boxW: Math.max(120, vw - headingRect.right),
          boxH: Math.max(120, cardsRect.top - secRect.top),
          screenY: cy,
          inView: secRect.bottom > 0 && secRect.top < vh,
        };
      }

      return {
        x: 2.2,
        y: 0.4,
        scale: 0.7,
        boxW: 260,
        boxH: 180,
        screenY: vh * 4,
        inView: false,
      };
    };

    const computeFinalCtaTarget = (): KeyframeTarget => {
      const approachEl = sectionRefs.finalApproachStage.current;
      const finalSecEl = sectionRefs.finalCta.current;

      if (approachEl && finalSecEl) {
        const r = approachEl.getBoundingClientRect();
        const finalRect = finalSecEl.getBoundingClientRect();
        const cx = r.left + r.width * 0.5;
        const cy = r.top + r.height * 0.46;
        const [wx, wy] = screenToWorldAtZ(cx, cy, vw, vh, 0);
        const desired = isMobile ? 0.68 : 0.96;
        return {
          x: wx,
          y: wy,
          scale: clampScaleToBox(desired, r.width, r.height, pxPerUnit, 12),
          boxW: r.width,
          boxH: r.height,
          screenY: cy,
          inView:
            (r.bottom > 0 && r.top < vh) ||
            (finalRect.bottom > 0 && finalRect.top < vh),
        };
      }

      return {
        x: 0,
        y: 0.3,
        scale: isMobile ? 0.65 : 0.92,
        boxW: 260,
        boxH: 180,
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

    // Determine whether the sticky hero pool sequence is actively driving the scene
    const heroOuterRect = sectionRefs.hero.current?.getBoundingClientRect();
    const heroInView = heroOuterRect
      ? heroOuterRect.bottom > -80 && heroOuterRect.top < vh + 80
      : false;
    const heroSeqActive = heroInView && p < 0.995;

    // 4. Camera pitch: looks down ~18° during hero, tilts +4° on fall (desktop only), levels to 0° by p = 0.98
    const basePitch = MathUtils.degToRad(18);
    const fallTilt = isPhone
      ? 0
      : MathUtils.degToRad(4) *
        smoothstep(0.12, 0.4, p) *
        (1 - smoothstep(0.76, 0.94, p));
    const heroCamWeight = heroSeqActive ? 1 - smoothstep(0.84, 0.98, p) : 0;
    const camPitch = (basePitch + fallTilt) * heroCamWeight;
    camera.position.set(
      0,
      Math.sin(camPitch) * CAMERA_Z,
      Math.cos(camPitch) * CAMERA_Z
    );
    camera.lookAt(0, 0, 0);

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

    // 7. Serum Pool, Crown Splash & Rebound Column (only while hero container is in view & p < 0.99)
    const poolOpacity = heroSeqActive ? 1 - smoothstep(0.85, 0.97, p) : 0;
    const showPool = heroSeqActive && poolOpacity > 0.005;
    poolLayoutRef.current.poolY = poolY;
    poolLayoutRef.current.poolCenterZ = poolCenterZ;
    poolLayoutRef.current.visible = showPool;

    if (serumPoolMeshRef.current) {
      serumPoolMeshRef.current.visible = showPool;
      if (showPool) {
        serumPoolMeshRef.current.position.set(0, poolY, poolCenterZ);
        serumPoolUniforms.uImpactCenter.value.set(impactLocalX, impactLocalY);
        serumPoolUniforms.uIdleT.value = t;
        serumPoolUniforms.uIdleAmp.value = 0.004;
        serumPoolUniforms.uPoolOpacity.value = poolOpacity;
        serumPoolUniforms.uStaticRingMode.value = 0;

        // Primary ripple: t = 0 at p = 0.40, rising to ~5.0 by p = 0.85
        const rippleT = p > 0.4 ? ((p - 0.4) / 0.45) * 5.0 : 0;
        serumPoolUniforms.uRippleT.value = rippleT;

        // Secondary ripples: 0..N-1 from crown droplets landing, last slot from rebound collapse
        const distScale = isPhone ? 0.72 : 1.0;
        const heightScale = isPhone ? 0.75 : 1.0;
        const dropCount = crownDropletSpecs.length;
        let anyCrownVisible = false;
        let anySecRippleActive = false;

        for (let i = 0; i < MAX_SECONDARY_RIPPLES; i += 1) {
          if (i < dropCount) {
            const spec = crownDropletSpecs[i];
            const landP = spec.launchP + spec.durationP;
            const flightU = (p - spec.launchP) / spec.durationP;

            if (flightU > 0 && flightU < 1) {
              anyCrownVisible = true;
              const dist = lerp(spec.startDist, spec.landDist, flightU) * distScale;
              const arcH = 4 * spec.peakHeight * heightScale * flightU * (1 - flightU);
              const dx = Math.cos(spec.angle) * dist;
              const dz = Math.sin(spec.angle) * dist;
              const env =
                smoothstep(0, 0.08, flightU) * smoothstep(1, 0.88, flightU);
              const r = spec.radius * env;
              const stretch = 1 + 0.28 * Math.abs(1 - 2 * flightU);

              crownDummy.position.set(
                impactX + dx,
                poolY + 0.02 + arcH,
                impactZ + dz
              );
              crownDummy.rotation.set(0, -spec.angle, 0);
              crownDummy.scale.set(r, r * stretch, r);
              crownDummy.updateMatrix();
              crownSplashRef.current?.setMatrixAt(i, crownDummy.matrix);
            } else {
              crownDummy.position.set(impactX, poolY - 5, impactZ);
              crownDummy.scale.setScalar(0.0001);
              crownDummy.updateMatrix();
              crownSplashRef.current?.setMatrixAt(i, crownDummy.matrix);
            }

            if (p > landP) {
              anySecRippleActive = true;
              const secAge = ((p - landP) / 0.45) * 5.0;
              const landDistScaled = spec.landDist * distScale;
              const landLocalX = impactX + Math.cos(spec.angle) * landDistScaled;
              const landLocalY = -(
                impactZ +
                Math.sin(spec.angle) * landDistScaled -
                poolCenterZ
              );
              serumPoolUniforms.uSecRipples.value[i].set(
                landLocalX,
                landLocalY,
                secAge,
                0.028
              );
            } else {
              serumPoolUniforms.uSecRipples.value[i].set(0, 0, -1, 0);
            }
          } else if (i === MAX_SECONDARY_RIPPLES - 1) {
            // Rebound column collapse secondary ripple at center (starts p = 0.595)
            if (p > 0.595) {
              anySecRippleActive = true;
              const collapseAge = ((p - 0.595) / 0.45) * 5.0;
              serumPoolUniforms.uSecRipples.value[i].set(
                impactLocalX,
                impactLocalY,
                collapseAge,
                0.044
              );
            } else {
              serumPoolUniforms.uSecRipples.value[i].set(0, 0, -1, 0);
            }
          } else {
            serumPoolUniforms.uSecRipples.value[i].set(0, 0, -1, 0);
          }
        }
        serumPoolUniforms.uHasSecRipples.value = anySecRippleActive ? 1 : 0;

        // Interactive pointer / tap ripples (last 8, amplitude 0.03, k = 14, decays in 1.5s)
        let anyPtrRippleActive = false;
        for (let i = 0; i < MAX_POINTER_RIPPLES; i += 1) {
          const slot = ptrRippleSlotsRef.current[i];
          if (slot.active) {
            const ageSec = (nowMs - slot.startMs) * 0.001;
            if (ageSec >= 0 && ageSec < POINTER_RIPPLE_DURATION_SEC) {
              anyPtrRippleActive = true;
              serumPoolUniforms.uPtrRipples.value[i].set(
                slot.x,
                slot.y,
                Math.max(0.002, ageSec),
                POINTER_RIPPLE_AMPLITUDE
              );
            } else {
              slot.active = false;
              serumPoolUniforms.uPtrRipples.value[i].set(0, 0, -1, 0);
            }
          } else {
            serumPoolUniforms.uPtrRipples.value[i].set(0, 0, -1, 0);
          }
        }
        serumPoolUniforms.uHasPtrRipples.value = anyPtrRippleActive ? 1 : 0;

        if (crownSplashRef.current) {
          crownSplashRef.current.visible = anyCrownVisible;
          if (anyCrownVisible) {
            crownSplashRef.current.instanceMatrix.needsUpdate = true;
          }
        }
      } else if (crownSplashRef.current) {
        crownSplashRef.current.visible = false;
      }
    }

    // Rebound serum column (p = 0.48 -> 0.63): rises 0 -> 0.9, narrows at top, collapses back into pool
    const colPeakH = isPhone ? 0.72 : 1.0; // geometry height is 0.90 -> 0.90 on desktop, 0.65 on phone
    const colRadial = isPhone ? 0.78 : 1.0;
    if (reboundColumnRef.current) {
      const colVisible = showPool && p >= 0.478 && p <= 0.635;
      reboundColumnRef.current.visible = colVisible;
      if (colVisible) {
        let hFactor = 0;
        if (p < 0.56) {
          const growU = clamp01((p - 0.48) / 0.08);
          hFactor = Math.sin(growU * Math.PI * 0.5);
        } else {
          const collapseU = clamp01((p - 0.56) / 0.07);
          hFactor = lerp(1, 0, collapseU * collapseU);
        }
        reboundPinchUniform.value = smoothstep(0.52, 0.595, p);
        reboundColumnRef.current.position.set(impactX, poolY - 0.02, impactZ);
        reboundColumnRef.current.scale.set(
          colRadial,
          Math.max(0.001, hFactor * colPeakH),
          colRadial
        );
      }
    }

    // 8. VIP one-time 3-pulse trigger when VIP is active
    const s = scrollRef.current;
    if (!vipPulsedRef.current && (wVip > 0.65 || s.vip >= 0.45)) {
      vipPulsedRef.current = true;
      vipPulseStartRef.current = nowMs;
    }

    let vipPulseScale = 1;
    if (vipPulseStartRef.current !== null) {
      const elapsedMs = nowMs - vipPulseStartRef.current;
      for (let pulseIdx = 0; pulseIdx < 3; pulseIdx += 1) {
        const start = pulseIdx * 500;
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

    // 9. Final CTA 500ms drop fall toward band top edge (scale 1 -> 0.6, opacity 1 -> 0)
    let finalFallT = 0;
    let finalScaleMult = 1;
    let finalOpacityMult = 1;
    if (finalLandedRef.current) {
      finalFallT = 1;
      finalScaleMult = 0.6;
      finalOpacityMult = 0;
    } else if (finalFallStartMsRef.current !== null) {
      const fallElapsedMs = nowMs - finalFallStartMsRef.current;
      const fp = clamp01(fallElapsedMs / 500);
      finalFallT = fp * fp;
      finalScaleMult = lerp(1, 0.6, fp);
      finalOpacityMult = lerp(1, 0, fp);
      if (fp >= 1) {
        finalLandedRef.current = true;
      }
    }

    // 10. Compute story drop position & scale (for Explorer..Final CTA and Hero hand-off)
    const finalSecEl = sectionRefs.finalCta.current;
    const finalBandTopY = finalSecEl
      ? screenToWorldAtZ(
          vw * 0.5,
          finalSecEl.getBoundingClientRect().top + 6,
          vw,
          vh,
          0
        )[1]
      : finalTarget.y - 0.65;
    const finalYWithFall = lerp(finalTarget.y, finalBandTopY, finalFallT);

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

    if (
      smoothedMainXRef.current === null ||
      smoothedMainYRef.current === null ||
      smoothedMainScaleRef.current === null ||
      (heroSeqActive && p < 0.85)
    ) {
      // Snap story smoothing to heroTarget while hero sequence owns the drop so hand-off at p = 0.85 has zero jump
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

    const effectiveSplit = smoothstep(0.28, 0.72, wCategories);
    const mainFadeForSplit = 1 - effectiveSplit;
    const mainFadeForFinal = lerp(1, finalOpacityMult, wFinal);
    let mainOpacity = clamp01(mainFadeForSplit * mainFadeForFinal);
    let finalMainScale =
      mainScale *
      lerp(1, 0.65, effectiveSplit) *
      vipPulseScale *
      lerp(1, finalScaleMult, wFinal);

    let dropXPos = mainX;
    let dropYPos = mainY + idleBobY * lerp(1, 0, finalFallT * wFinal);
    let dropZPos = 0;
    let dropScaleX = finalMainScale * wobbleX;
    let dropScaleY = finalMainScale;
    let dropScaleZ = finalMainScale * wobbleZ;
    let dropRotY = idleRotY + tiltRotY;
    let dropVisible = mainOpacity > 0.02;
    let reflectionOpacity = 0;
    let causticAllowed = 1;

    // 11. Override main drop with the 6-phase scroll-driven hero serum sequence for p < 0.85
    if (heroSeqActive && p < 0.86) {
      causticAllowed = 0;
      const impactY = poolY + 0.16 * heroDropScale;
      const columnTipY = poolY + 0.9 * colPeakH;

      if (p <= 0.12) {
        // Phase 1: HOLD
        dropXPos = impactX;
        dropYPos = holdY + idleBobY;
        dropZPos = impactZ;
        dropScaleX = heroDropScale * wobbleX;
        dropScaleY = heroDropScale;
        dropScaleZ = heroDropScale * wobbleZ;
        dropVisible = true;
        mainOpacity = 1;
        reflectionOpacity = 0.24;
      } else if (p <= 0.4) {
        // Phase 2: FALL (ease-in quad + stretch y: 1->1.12, xz: 1->0.94)
        const fallU = (p - 0.12) / 0.28;
        const fallEase = fallU * fallU;
        const stretchY = lerp(1, 1.12, fallEase);
        const stretchXZ = lerp(1, 0.94, fallEase);

        dropXPos = impactX;
        dropYPos = lerp(holdY, impactY, fallEase) + idleBobY * (1 - fallU);
        dropZPos = impactZ;
        dropScaleX = heroDropScale * stretchXZ;
        dropScaleY = heroDropScale * stretchY;
        dropScaleZ = heroDropScale * stretchXZ;
        dropVisible = true;
        mainOpacity = 1;
        reflectionOpacity = lerp(0.24, 0.12, fallEase);
      } else if (p < 0.55) {
        // Phase 3: IMPACT — drop sinks and scales to 0 within 0.03 of p
        const sinkU = clamp01((p - 0.4) / 0.03);
        const sFactor = 1 - sinkU * sinkU;
        dropXPos = impactX;
        dropYPos = lerp(impactY, poolY - 0.22, sinkU);
        dropZPos = impactZ;
        dropScaleX = heroDropScale * 0.94 * sFactor;
        dropScaleY = heroDropScale * 1.12 * sFactor;
        dropScaleZ = heroDropScale * 0.94 * sFactor;
        dropVisible = sFactor > 0.02;
        mainOpacity = sFactor;
        reflectionOpacity = 0;
      } else if (p <= 0.62) {
        // Phase 4 (tail): NEW DROP PINCHES OFF at tip of rebound column
        const pinchU = smoothstep(0.55, 0.62, p);
        const pinchScale = lerp(0.08, 0.44, pinchU) * heroDropScale;
        const stretchY = lerp(1.18, 1.04, pinchU);
        const stretchXZ = lerp(0.88, 0.98, pinchU);

        dropXPos = impactX;
        dropYPos = lerp(columnTipY - 0.06, columnTipY + 0.14, pinchU);
        dropZPos = impactZ;
        dropScaleX = pinchScale * stretchXZ;
        dropScaleY = pinchScale * stretchY;
        dropScaleZ = pinchScale * stretchXZ;
        dropVisible = pinchU > 0.02;
        mainOpacity = smoothstep(0.55, 0.575, p);
        reflectionOpacity = 0.14 * pinchU;
      } else {
        // Phase 5: RISE (p = 0.62 -> 0.85) — new drop floats up & right, turning, growing to full size at heroTarget
        const riseU = smoothstep(0.62, 0.85, p);
        const startY = columnTipY + 0.14;
        const startScale = 0.44 * heroDropScale;
        const curScale = lerp(startScale, heroTarget.scale, riseU);
        const stretchY = lerp(1.04, 1.0, riseU);
        const stretchXZ = lerp(0.98, 1.0, riseU);

        dropXPos = lerp(impactX, heroTarget.x, riseU);
        dropYPos = lerp(startY, heroTarget.y, riseU) + idleBobY * riseU;
        dropZPos = lerp(impactZ, 0, riseU);
        dropScaleX = curScale * stretchXZ * wobbleX;
        dropScaleY = curScale * stretchY;
        dropScaleZ = curScale * stretchXZ * wobbleZ;
        dropRotY = idleRotY + riseU * Math.PI * 0.9 + tiltRotY * riseU;
        dropVisible = true;
        mainOpacity = 1;
        reflectionOpacity = 0.14 * (1 - smoothstep(0.62, 0.78, p));
      }
    } else if (heroSeqActive) {
      // Phase 6: HAND-OFF (p = 0.86 -> 1.00) — drop smoothly owned by heroTarget -> Explorer
      causticAllowed = smoothstep(0.87, 0.97, p);
      dropRotY = idleRotY + Math.PI * 0.9 + tiltRotY;
    }

    if (mainGroupRef.current) {
      mainGroupRef.current.visible = dropVisible;
      mainGroupRef.current.position.set(dropXPos, dropYPos, dropZPos);
      mainGroupRef.current.rotation.set(tiltRotX * causticAllowed, dropRotY, 0);
      mainGroupRef.current.scale.set(
        Math.max(0.0001, dropScaleX),
        Math.max(0.0001, dropScaleY),
        Math.max(0.0001, dropScaleZ)
      );
    }

    if (mainMatRef.current) {
      mainMatRef.current.opacity = mainOpacity;
    }
    if (mainHighlightMatRef.current) {
      mainHighlightMatRef.current.opacity = 0.16 * mainOpacity;
    }

    // Mirrored reflection of drop in the serum pool
    if (reflectionGroupRef.current && reflectionMatRef.current) {
      const showRefl = showPool && dropVisible && reflectionOpacity > 0.01;
      reflectionGroupRef.current.visible = showRefl;
      if (showRefl) {
        reflectionGroupRef.current.position.set(
          dropXPos,
          2 * poolY - dropYPos,
          dropZPos
        );
        reflectionGroupRef.current.rotation.set(0, dropRotY, 0);
        reflectionGroupRef.current.scale.set(
          Math.max(0.0001, dropScaleX * 0.94),
          -Math.max(0.0001, dropScaleY * 0.78),
          Math.max(0.0001, dropScaleZ * 0.94)
        );
        reflectionMatRef.current.opacity = reflectionOpacity * poolOpacity;
      }
    }

    // 12. Soft contact shadow & luminous caustic beneath the main drop (active once pool hands off)
    const causticOffsetY = (isMobile ? 0.6 : 0.68) * finalMainScale;
    if (causticMeshRef.current && causticMatRef.current) {
      const causticStrength = clamp01(mainOpacity * causticAllowed);
      causticMeshRef.current.visible = causticStrength > 0.02;
      causticMeshRef.current.position.set(
        mainX - 0.02 * finalMainScale,
        mainY - causticOffsetY,
        -0.4
      );
      causticMeshRef.current.scale.set(
        1.42 * finalMainScale,
        0.44 * finalMainScale,
        1
      );
      causticMatRef.current.opacity = (isMobile ? 0.68 : 0.84) * causticStrength;
    }

    // 13. Three category-tinted drops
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

    // 14. Provider thin forest ring (#47574C): faces camera every frame and draws in (0 -> 1, 700ms) on section entry
    if (providerRingRef.current) {
      const providerEl = sectionRefs.provider.current;
      const providerRect = providerEl?.getBoundingClientRect();
      const providerEntered = Boolean(
        providerRect &&
          providerRect.top < vh * 0.88 &&
          providerRect.bottom > vh * 0.12
      );
      const providerExited = Boolean(
        !providerRect || providerRect.bottom <= 0 || providerRect.top >= vh
      );

      if (providerExited) {
        providerRingStartRef.current = null;
      } else if (providerEntered && providerRingStartRef.current === null) {
        providerRingStartRef.current = nowMs;
      }

      let drawInScale = 0;
      if (providerRingStartRef.current !== null) {
        const drawP = clamp01((nowMs - providerRingStartRef.current) / 700);
        drawInScale = 1 - Math.pow(1 - drawP, 3);
      }

      const sectionPresence = smoothstep(0.2, 0.55, wProvider);
      const ringFactor = drawInScale * sectionPresence;

      providerRingRef.current.visible = ringFactor > 0.01;
      if (ringFactor > 0.01) {
        const maxRingDiameterPx =
          Math.min(providerTarget.boxW, providerTarget.boxH) - 18;
        const maxRingScale = Math.max(
          0.35,
          maxRingDiameterPx / (2.0 * 0.92 * pxPerUnit)
        );
        const desiredRingScale = providerTarget.scale * 1.04;
        const clampedRingScale =
          Math.min(desiredRingScale, maxRingScale) * ringFactor;

        providerRingRef.current.position.set(mainX, dropYPos, -0.15);
        providerRingRef.current.scale.setScalar(
          Math.max(0.001, clampedRingScale)
        );
        providerRingRef.current.lookAt(camera.position);
      }
    }
  });

  return (
    <>
      {/* Real stone scene background so glass never refracts transparent black */}
      <color attach="background" args={['#EAEAE4']} />

      {/* Large soft stone-to-linen gradient backdrop plane far behind the drop & pitched camera */}
      <mesh position={[0, -2, -16]} renderOrder={-10}>
        <planeGeometry args={[72, 54]} />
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
      <mesh ref={locationBgRef} visible={false} renderOrder={-5}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial color="#EAEAE4" depthWrite={false} toneMapped={false} />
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

      {/* Shallow sage serum pool (PlaneGeometry 14x8 with analytic ripple normals & smooth edge falloff) */}
      <mesh
        ref={serumPoolMeshRef}
        geometry={serumPoolGeometry}
        material={serumPoolMaterial}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -1.32, 0.95]}
        renderOrder={0}
      />

      {/* Soft mirrored reflection of the hovering drop in the serum pool surface */}
      <group ref={reflectionGroupRef} visible={false}>
        <mesh geometry={dropGeometry} renderOrder={1}>
          <meshBasicMaterial
            ref={reflectionMatRef}
            color="#8AA194"
            transparent
            opacity={0.22}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Crown splash droplets (InstancedMesh: 14 desktop, 8 phone, radius 0.03..0.06) */}
      <instancedMesh
        ref={crownSplashRef}
        args={[dropletSphereGeometry, crownDropletMaterial, crownDropletSpecs.length]}
        visible={false}
        frustumCulled={false}
        renderOrder={2}
      />

      {/* Rebound serum column rising from impact center & pinching off new drop */}
      <mesh
        ref={reboundColumnRef}
        geometry={reboundColumnGeometry}
        material={reboundColumnMaterial}
        visible={false}
        renderOrder={2}
      />

      {/* Luminous soft caustic & contact shadow beneath the main drop (post-hero story sections) */}
      <mesh ref={causticMeshRef} visible={false} renderOrder={-2}>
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
        <mesh geometry={dropGeometry} renderOrder={3}>
          <DropMaterial
            color="#CFE0D6"
            attenuationColor="#A4B7AB"
            usePhysicalMaterial={usePhysicalMaterial}
            isSoftwareGl={isSoftwareGl}
            materialRef={(mat) => {
              mainMatRef.current = mat;
            }}
          />
        </mesh>
        <mesh
          geometry={specularHighlightGeometry}
          position={[0.04, -0.04, 0.08]}
          scale={[0.9, 0.9, 0.6]}
          renderOrder={3}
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
                usePhysicalMaterial={usePhysicalMaterial}
                isSoftwareGl={isSoftwareGl}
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

      {/* Provider thin forest ring (faces camera every frame) */}
      <mesh ref={providerRingRef} visible={false}>
        <torusGeometry args={[0.92, 0.015, 24, 96]} />
        <meshStandardMaterial
          color="#47574C"
          emissive="#47574C"
          emissiveIntensity={0.28}
          roughness={0.5}
          metalness={0.05}
        />
      </mesh>
    </>
  );
}

interface TreeShakenCanvasProps {
  frameloop: 'always' | 'demand' | 'never';
  dpr: [number, number] | number;
  fillContainer?: boolean;
  children: ReactNode;
}

function TreeShakenCanvas({
  frameloop,
  dpr,
  fillContainer = false,
  children,
}: TreeShakenCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rootRef = useRef<ReconcilerRoot<HTMLCanvasElement> | null>(null);
  const [size, setSize] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1280,
    height: typeof window !== 'undefined' ? window.innerHeight : 800,
    top: 0,
    left: 0,
  }));

  useEffect(() => {
    const measure = () => {
      if (fillContainer && canvasRef.current?.parentElement) {
        const rect = canvasRef.current.parentElement.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          setSize({
            width: Math.round(rect.width),
            height: Math.round(rect.height),
            top: 0,
            left: 0,
          });
          return;
        }
      }
      setSize({
        width: window.innerWidth,
        height: window.innerHeight,
        top: 0,
        left: 0,
      });
    };

    measure();
    window.addEventListener('resize', measure, { passive: true });

    let ro: ResizeObserver | null = null;
    if (
      fillContainer &&
      typeof ResizeObserver !== 'undefined' &&
      canvasRef.current?.parentElement
    ) {
      ro = new ResizeObserver(measure);
      ro.observe(canvasRef.current.parentElement);
    }

    return () => {
      window.removeEventListener('resize', measure);
      ro?.disconnect();
    };
  }, [fillContainer]);

  const configuredRef = useRef(false);
  const latestChildrenRef = useRef<ReactNode>(children);
  latestChildrenRef.current = children;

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
          far: 60,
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
          configuredRef.current = true;
          currentRoot.render(latestChildrenRef.current);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [frameloop, dpr, size]);

  useLayoutEffect(() => {
    if (configuredRef.current && rootRef.current) {
      rootRef.current.render(children);
    }
  }, [children]);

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
  heroProgress,
  poolPointerHandlerRef,
  hoveredCategoryId,
  isMobile,
  isPhone,
  isSoftwareGl,
  staticHeroOnly = false,
  finalLandingRunId,
  finalLandingArmed,
  onReady,
}: SerenityDropSceneProps) {
  const invalidateRef = useRef<(() => void) | null>(null);
  const hoveredCategoryIdRef = useRef<CategoryCardId | null>(hoveredCategoryId);
  hoveredCategoryIdRef.current = hoveredCategoryId;

  const heroPRef = useRef<number>(heroProgress ? heroProgress.get() : 0);

  const [isTabHidden, setIsTabHidden] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.hidden : false
  );
  const [usePhysicalMaterial, setUsePhysicalMaterial] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [anyStoryInView, setAnyStoryInView] = useState<boolean>(true);
  const isPaused = isTabHidden || !anyStoryInView;
  const isPausedRef = useRef(isPaused);
  isPausedRef.current = isPaused;

  // Subscribe to Motion's smoothed hero scroll progress (stiffness 90, damping 22)
  useEffect(() => {
    if (!heroProgress || staticHeroOnly) {
      heroPRef.current = 0;
      return;
    }
    heroPRef.current = heroProgress.get();
    const unsub = heroProgress.on('change', (v) => {
      heroPRef.current = v;
      if (!isPausedRef.current && !isSoftwareGl) {
        invalidateRef.current?.();
      }
    });
    return () => unsub();
  }, [heroProgress, staticHeroOnly, isSoftwareGl]);

  // Below 768px switch to MeshPhysicalMaterial instead of MeshTransmissionMaterial
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setUsePhysicalMaterial(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Pause when tab is hidden
  useEffect(() => {
    const handleVisibility = () => {
      setIsTabHidden(document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () =>
      document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  // Pause when hero and all story sections are off screen
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') {
      setAnyStoryInView(true);
      return;
    }

    const targets = staticHeroOnly
      ? [sectionRefs.hero.current].filter(
          (el): el is HTMLElement => el !== null
        )
      : [
          sectionRefs.hero.current,
          sectionRefs.explorer.current,
          sectionRefs.categories.current,
          sectionRefs.provider.current,
          sectionRefs.vip.current,
          sectionRefs.location.current,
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
  }, [sectionRefs, staticHeroOnly]);

  const scrollRef = useRef<ScrollState>({
    hero: 0,
    explorer: 0,
    categories: 0,
    provider: 0,
    vip: 0,
    finalCta: 0,
  });

  // Motion useScroll bound to story sections below the hero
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

  const explorerSpring = useSpring(explorerRaw, SPRING_CONFIG);
  const categoriesSpring = useSpring(categoriesRaw, SPRING_CONFIG);
  const providerSpring = useSpring(providerRaw, SPRING_CONFIG);
  const vipSpring = useSpring(vipRaw, SPRING_CONFIG);
  const finalCtaSpring = useSpring(finalCtaRaw, SPRING_CONFIG);

  useEffect(() => {
    if (staticHeroOnly) return;

    const syncAndInvalidate = () => {
      if (!isPausedRef.current) {
        invalidateRef.current?.();
      }
    };

    const unsubs = [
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
    staticHeroOnly,
    explorerSpring,
    categoriesSpring,
    providerSpring,
    vipSpring,
    finalCtaSpring,
  ]);

  // Cap canvas at DPR 1.5 on all devices (1 on software WebGL)
  const dpr: [number, number] | number = isSoftwareGl ? 1 : [1, 1.5];

  return (
    <div
      aria-hidden="true"
      className={
        staticHeroOnly
          ? 'pointer-events-none absolute inset-0 z-0'
          : 'pointer-events-none fixed inset-0 z-0'
      }
    >
      <TreeShakenCanvas
        frameloop={isPaused ? 'never' : 'demand'}
        dpr={dpr}
        fillContainer={staticHeroOnly}
      >
        <SerenityDropContent
          scrollRef={scrollRef}
          heroPRef={heroPRef}
          poolPointerHandlerRef={poolPointerHandlerRef}
          sectionRefs={sectionRefs}
          hoveredCategoryIdRef={hoveredCategoryIdRef}
          isMobile={isMobile}
          isPhone={isPhone}
          usePhysicalMaterial={usePhysicalMaterial}
          isSoftwareGl={isSoftwareGl}
          staticHeroOnly={staticHeroOnly}
          isPaused={isPaused}
          finalLandingRunId={finalLandingRunId}
          finalLandingArmed={finalLandingArmed}
          onReady={onReady}
          invalidateRef={invalidateRef}
        />
      </TreeShakenCanvas>
    </div>
  );
}
