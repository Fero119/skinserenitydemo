import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
  type RefObject,
} from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Lightformer,
  MeshTransmissionMaterial,
  Torus,
} from '@react-three/drei';
import { useScroll, useSpring } from 'motion/react';
import { createTeardropGeometry } from './dropGeometry';

export type CategoryCardId =
  | 'cat-injectables'
  | 'cat-face-body'
  | 'cat-wellness';

export interface SerenitySectionRefs {
  hero: RefObject<HTMLElement | null>;
  explorer: RefObject<HTMLElement | null>;
  categories: RefObject<HTMLElement | null>;
  provider: RefObject<HTMLElement | null>;
  vip: RefObject<HTMLElement | null>;
  finalCta: RefObject<HTMLElement | null>;
  catCards: Record<CategoryCardId, RefObject<HTMLElement | null>>;
}

export interface SerenityDropSceneProps {
  sectionRefs: SerenitySectionRefs;
  hoveredCategoryId: CategoryCardId | null;
  isMobile: boolean;
  isSoftwareGl: boolean;
  onFinalRippleTrigger: (active: boolean) => void;
}

interface ScrollState {
  hero: number;
  explorer: number;
  categories: number;
  provider: number;
  vip: number;
  finalCta: number;
}

const SMALL_DROP_TINTS: Record<CategoryCardId, string> = {
  'cat-injectables': '#C9D6CE',
  'cat-face-body': '#A4B7AB',
  'cat-wellness': '#7F9C8E',
};

const CATEGORY_ORDER: CategoryCardId[] = [
  'cat-injectables',
  'cat-face-body',
  'cat-wellness',
];

const TRIANGLE_OFFSETS: ReadonlyArray<[number, number, number]> = [
  [0, 0.58, 0.08],
  [-0.58, -0.38, -0.05],
  [0.58, -0.38, 0.05],
];

const SPRING_CONFIG = { stiffness: 80, damping: 20 };
const MAX_TILT_RAD = THREE.MathUtils.degToRad(4);

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const x = clamp01(t);
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function screenToWorld(
  clientX: number,
  clientY: number,
  viewportWidth: number,
  viewportHeight: number,
  cameraFovDeg: number,
  cameraZ: number
): [number, number] {
  const safeW = Math.max(1, viewportWidth);
  const safeH = Math.max(1, viewportHeight);
  const ndcX = (clientX / safeW) * 2 - 1;
  const ndcY = -(clientY / safeH) * 2 + 1;
  const vFov = THREE.MathUtils.degToRad(cameraFovDeg);
  const visibleHeight = 2 * Math.tan(vFov / 2) * cameraZ;
  const visibleWidth = visibleHeight * (safeW / safeH);
  return [(ndcX * visibleWidth) / 2, (ndcY * visibleHeight) / 2];
}

class EnvErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function ProceduralStudioEnvironment() {
  return (
    <Environment resolution={256} frames={1} environmentIntensity={0.42}>
      <Lightformer
        form="rect"
        intensity={2.4}
        color="#FFF4E6"
        position={[-4, 4, 4]}
        scale={[6, 6, 1]}
        target={[0, 0, 0]}
      />
      <Lightformer
        form="rect"
        intensity={1.6}
        color="#A4B7AB"
        position={[5, 2, -4]}
        scale={[7, 5, 1]}
        target={[0, 0, 0]}
      />
      <Lightformer
        form="ring"
        intensity={0.9}
        color="#EAEAE4"
        position={[0, 6, 1]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={6}
      />
    </Environment>
  );
}

interface DropMaterialProps {
  color: string;
  usePhysicalFallback: boolean;
  isSoftwareGl: boolean;
  materialRef?: (mat: THREE.Material | null) => void;
}

function DropMaterial({
  color,
  usePhysicalFallback,
  isSoftwareGl,
  materialRef,
}: DropMaterialProps) {
  if (usePhysicalFallback) {
    return (
      <meshPhysicalMaterial
        ref={(mat) => materialRef?.(mat)}
        color={color}
        transmission={isSoftwareGl ? 0 : 0.95}
        transparent
        opacity={isSoftwareGl ? 0.78 : 1}
        roughness={0.1}
        metalness={0}
        clearcoat={1}
        clearcoatRoughness={0.08}
        ior={1.33}
        thickness={0.8}
        attenuationColor={color}
        attenuationDistance={1.4}
      />
    );
  }

  return (
    <MeshTransmissionMaterial
      ref={(mat) => materialRef?.(mat as unknown as THREE.Material | null)}
      color={color}
      transmission={1}
      thickness={0.8}
      roughness={0.05}
      ior={1.33}
      chromaticAberration={0.03}
      anisotropicBlur={0.1}
      distortion={0.15}
      distortionScale={0.3}
      temporalDistortion={0.05}
      backside
      samples={6}
      resolution={256}
      transparent
    />
  );
}

interface SceneContentProps {
  scrollRef: RefObject<ScrollState>;
  sectionRefs: SerenitySectionRefs;
  hoveredCategoryIdRef: RefObject<CategoryCardId | null>;
  isMobile: boolean;
  isSoftwareGl: boolean;
  onFinalRippleTrigger: (active: boolean) => void;
  invalidateRef: RefObject<(() => void) | null>;
}

function SerenityDropContent({
  scrollRef,
  sectionRefs,
  hoveredCategoryIdRef,
  isMobile,
  isSoftwareGl,
  onFinalRippleTrigger,
  invalidateRef,
}: SceneContentProps) {
  const { invalidate, camera } = useThree();
  const usePhysicalFallback = isMobile || isSoftwareGl;

  // Bind invalidate to parent scroll listeners
  useEffect(() => {
    invalidateRef.current = invalidate;
    invalidate();
    return () => {
      invalidateRef.current = null;
    };
  }, [invalidate, invalidateRef]);

  // Procedural teardrop geometry + inner highlight sphere + ripple ring geometry
  const dropGeometry = useMemo(() => createTeardropGeometry(0.68), []);
  const highlightGeometry = useMemo(
    () => new THREE.SphereGeometry(0.14, 24, 24),
    []
  );
  const rippleGeometry = useMemo(() => new THREE.RingGeometry(0.95, 1.0, 96), []);

  useEffect(() => {
    return () => {
      dropGeometry.dispose();
      highlightGeometry.dispose();
      rippleGeometry.dispose();
    };
  }, [dropGeometry, highlightGeometry, rippleGeometry]);

  // Refs to 3D objects
  const mainGroupRef = useRef<THREE.Group | null>(null);
  const mainMatRef = useRef<THREE.Material | null>(null);
  const mainHighlightMatRef = useRef<THREE.MeshBasicMaterial | null>(null);

  const smallGroupRefs = useRef<Array<THREE.Group | null>>([null, null, null]);
  const smallMatRefs = useRef<Array<THREE.Material | null>>([null, null, null]);
  const smallHighlightMatRefs = useRef<Array<THREE.MeshBasicMaterial | null>>([
    null,
    null,
    null,
  ]);

  const providerRingRef = useRef<THREE.Mesh | null>(null);
  const contactShadowGroupRef = useRef<THREE.Group | null>(null);

  const rippleGroupRef = useRef<THREE.Group | null>(null);
  const rippleMeshRefs = useRef<Array<THREE.Mesh | null>>([null, null, null]);
  const rippleMatRefs = useRef<Array<THREE.MeshBasicMaterial | null>>([
    null,
    null,
    null,
  ]);

  // Animation state refs (zero allocations in useFrame)
  const mountTimeRef = useRef<number>(performance.now());
  const elapsedRef = useRef<number>(0);
  const pointerTargetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const pointerCurrentRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const hoverLiftRef = useRef<[number, number, number]>([0, 0, 0]);
  const hoverSpinRef = useRef<[number, number, number]>([0, 0, 0]);

  // One-time VIP 3-pulse trigger
  const vipPulsedRef = useRef<boolean>(false);
  const vipPulseStartRef = useRef<number | null>(null);

  // Final CTA ripple trigger
  const finalRippleActiveRef = useRef<boolean>(false);
  const finalRippleStartRef = useRef<number | null>(null);

  // Cached card world anchors (recalculated on resize & scroll)
  const cardWorldAnchorsRef = useRef<Array<[number, number]>>([
    [-2.4, 0.4],
    [0, 0.4],
    [2.4, 0.4],
  ]);
  const finalImpactYRef = useRef<number>(-0.9);

  // Desktop pointer tracking (max 4° tilt; zero analytics)
  useEffect(() => {
    if (isMobile) {
      pointerTargetRef.current = { x: 0, y: 0 };
      return;
    }

    const handlePointerMove = (event: PointerEvent) => {
      const nx = (event.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (event.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      pointerTargetRef.current.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerTargetRef.current.y = THREE.MathUtils.clamp(ny, -1, 1);
      invalidate();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, [isMobile, invalidate]);

  // Recalculate world coordinates of category cards & Final CTA top edge on resize/scroll
  useEffect(() => {
    const persp = camera as THREE.PerspectiveCamera;
    const fov = persp.fov ?? 32;
    const camZ = persp.position.z ?? 8;

    const recalcAnchors = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      CATEGORY_ORDER.forEach((id, idx) => {
        const el = sectionRefs.catCards[id]?.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        // Float just above the top edge of each card's image
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + 44;
        cardWorldAnchorsRef.current[idx] = screenToWorld(
          cx,
          cy,
          vw,
          vh,
          fov,
          camZ
        );
      });

      const ctaEl = sectionRefs.finalCta.current;
      if (ctaEl) {
        const rect = ctaEl.getBoundingClientRect();
        const [, wy] = screenToWorld(vw * 0.5, rect.top, vw, vh, fov, camZ);
        finalImpactYRef.current = THREE.MathUtils.clamp(wy, -1.7, 1.2);
      }
    };

    recalcAnchors();
    window.addEventListener('resize', recalcAnchors, { passive: true });
    window.addEventListener('scroll', recalcAnchors, { passive: true });
    return () => {
      window.removeEventListener('resize', recalcAnchors);
      window.removeEventListener('scroll', recalcAnchors);
    };
  }, [camera, sectionRefs]);

  // Demand-mode animation driver: calls invalidate() smoothly while tab is visible
  useEffect(() => {
    let rafId = 0;
    let timeoutId = 0;
    let alive = true;

    const schedule = () => {
      if (!alive) return;
      if (document.hidden) {
        timeoutId = window.setTimeout(schedule, 250);
        return;
      }
      invalidate();
      if (isSoftwareGl) {
        timeoutId = window.setTimeout(() => {
          rafId = requestAnimationFrame(schedule);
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
  }, [invalidate, isSoftwareGl]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    elapsedRef.current += dt;
    const t = elapsedRef.current;
    const nowMs = performance.now();

    const s = scrollRef.current;

    // 1. Arrival drop-in & squash spring (Hero load)
    const ageSec = (nowMs - mountTimeRef.current) / 1000;
    let arrivalOffsetY = 0;
    let arrivalSquashY = 1;
    let arrivalSquashXZ = 1;
    if (ageSec < 0.72) {
      const fallT = clamp01(ageSec / 0.72);
      const easeIn = fallT * fallT * fallT;
      arrivalOffsetY = lerp(3.1, 0, easeIn);
    } else if (ageSec < 1.65) {
      const impactSec = ageSec - 0.72;
      // Damped spring squash: 0.85 -> 1.0
      const osc = Math.exp(-6.5 * impactSec) * Math.cos(14 * impactSec);
      arrivalSquashY = 1 - 0.15 * osc;
      arrivalSquashXZ = 1 + 0.08 * osc;
    }

    // 2. Smooth pointer tilt (desktop only, max 4 deg)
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

    // 3. Idle motion: turns 0.15 rad/s on y, bobs ±0.05, surface wobble ±1.5%
    const idleRotY = t * 0.15;
    const idleBobY = Math.sin(t * 1.15) * 0.05;
    const wobbleX = 1 + Math.sin(t * 1.4) * 0.015;
    const wobbleZ = 1 - Math.sin(t * 1.4) * 0.015;

    // 4. Keyframe weights (all continuous and reversible)
    const explorerEnter = smoothstep(0.06, 0.42, s.explorer);
    const splitAmount = smoothstep(0.45, 0.82, s.explorer);
    const catBlend = isMobile
      ? 0
      : smoothstep(0.08, 0.34, s.categories) *
        (1 - smoothstep(0.76, 0.96, s.categories));
    const providerEnter = smoothstep(0.12, 0.56, s.provider);
    const mergeAmount = smoothstep(0.18, 0.56, s.provider);
    const ringGrow =
      smoothstep(0.32, 0.64, s.provider) *
      (1 - smoothstep(0.8, 0.98, s.provider));
    const vipEnter = isMobile ? 0 : smoothstep(0.1, 0.45, s.vip);
    const finalEnter = smoothstep(0.04, 0.42, s.finalCta);
    const finalFall = smoothstep(0.42, 0.68, s.finalCta);

    // Effective split factor: rises in Explorer, merges back in Provider
    const effectiveSplit = clamp01(splitAmount * (1 - mergeAmount));

    // 5. VIP 3-pulse one-time trigger (desktop only, at 50% in view)
    if (!isMobile && !vipPulsedRef.current && s.vip >= 0.5) {
      vipPulsedRef.current = true;
      vipPulseStartRef.current = nowMs;
    }

    let vipPulseScale = 1;
    if (vipPulseStartRef.current !== null) {
      const elapsedMs = nowMs - vipPulseStartRef.current;
      // 3 pulses of 300ms each, 200ms apart: [0..300], [500..800], [1000..1300]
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

    // 6. Final CTA ripple trigger (reversible when scrolling back up)
    if (s.finalCta >= 0.66 && !finalRippleActiveRef.current) {
      finalRippleActiveRef.current = true;
      finalRippleStartRef.current = nowMs;
      onFinalRippleTrigger(true);
    } else if (s.finalCta < 0.52 && finalRippleActiveRef.current) {
      finalRippleActiveRef.current = false;
      finalRippleStartRef.current = null;
      onFinalRippleTrigger(false);
    }

    // 7. Compute main drop position & scale across keyframes
    let mainX = isMobile ? 0 : 2.3;
    let mainY = isMobile ? 1.25 : 0.05;
    let mainScale = isMobile ? 0.7 : 1.2;

    // Hero -> Explorer (Desktop glides LEFT to -2.3 below left copy; mobile stays centered above text)
    mainX = lerp(mainX, isMobile ? 0 : -2.3, explorerEnter);
    mainY = lerp(mainY, isMobile ? 1.3 : -0.55, explorerEnter);
    mainScale = lerp(mainScale, isMobile ? 0.7 : 1.0, explorerEnter);

    // Explorer -> Provider (Desktop stays left opposite right text column; mobile above text)
    mainX = lerp(mainX, isMobile ? 0 : -2.15, providerEnter);
    mainY = lerp(mainY, isMobile ? 1.3 : -0.1, providerEnter);
    mainScale = lerp(mainScale, isMobile ? 0.7 : 1.0, providerEnter);

    // Provider -> VIP teaser (Desktop only)
    if (!isMobile) {
      mainX = lerp(mainX, 2.2, vipEnter);
      mainY = lerp(mainY, 0.0, vipEnter);
      mainScale = lerp(mainScale, 1.0, vipEnter);
    }

    // -> Final CTA center above forest band, then falls to top edge
    mainX = lerp(mainX, 0, finalEnter);
    mainY = lerp(mainY, isMobile ? 1.2 : 1.45, finalEnter);
    mainY = lerp(mainY, finalImpactYRef.current, finalFall);
    mainScale = lerp(mainScale, isMobile ? 0.7 : 1.0, finalEnter);

    // Apply split shrink/fade & final impact disappearance
    const finalDisappear = smoothstep(0.62, 0.7, s.finalCta);
    const splitShrink = lerp(1.0, 0.6, effectiveSplit);
    const mainOpacity =
      clamp01((1 - effectiveSplit) * (1 - finalDisappear)) *
      (isSoftwareGl ? 0.78 : 1);
    const finalMainScale =
      mainScale * splitShrink * vipPulseScale * (1 - finalDisappear * 0.85);

    if (mainGroupRef.current) {
      mainGroupRef.current.visible = mainOpacity > 0.015;
      mainGroupRef.current.position.set(
        mainX,
        mainY + idleBobY + arrivalOffsetY * (1 - explorerEnter),
        0
      );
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
      mainHighlightMatRef.current.opacity = 0.2 * clamp01(1 - effectiveSplit) * (1 - finalDisappear);
    }

    // 8. Hero-only ContactShadows
    if (contactShadowGroupRef.current) {
      const shadowVisible = s.hero < 0.75 && explorerEnter < 0.35;
      contactShadowGroupRef.current.visible = shadowVisible;
      contactShadowGroupRef.current.position.set(
        mainX,
        isMobile ? 0.3 : -1.55,
        0
      );
    }

    // 9. Three small drops (Explorer split -> Categories cards -> Provider merge)
    const smallBaseScale = isMobile ? 0.38 : 0.55;
    const growEase = easeOutBack(effectiveSplit);
    const hoveredId = hoveredCategoryIdRef.current;

    CATEGORY_ORDER.forEach((catId, index) => {
      const group = smallGroupRefs.current[index];
      const mat = smallMatRefs.current[index];
      const highlightMat = smallHighlightMatRefs.current[index];
      if (!group) return;

      const isHovered = !isMobile && hoveredId === catId && catBlend > 0.2;
      const targetLift = isHovered ? 0.15 : 0;
      hoverLiftRef.current[index] = lerp(
        hoverLiftRef.current[index],
        targetLift,
        1 - Math.exp(-10 * dt)
      );
      if (isHovered) {
        hoverSpinRef.current[index] += dt * 1.6;
      }

      const [triX, triY, triZ] = TRIANGLE_OFFSETS[index];
      const triScaleSpread = isMobile ? 0.65 : 1.0;

      // Origin is main drop's center; expands into triangle around main drop
      const splitX = mainX + triX * triScaleSpread * effectiveSplit;
      const splitY = mainY + triY * triScaleSpread * effectiveSplit;
      const splitZ = triZ * effectiveSplit;

      // Blend to category card's on-screen anchor on desktop
      const [cardX, cardY] = cardWorldAnchorsRef.current[index];
      const posX = lerp(splitX, cardX, catBlend);
      const posY =
        lerp(splitY, cardY, catBlend) +
        Math.sin(t * 1.2 + index * 1.7) * 0.04 +
        hoverLiftRef.current[index];
      const posZ = lerp(splitZ, 0.15, catBlend);

      const currentScale = Math.max(0.001, smallBaseScale * growEase);
      const smallOpacity =
        clamp01(effectiveSplit) * (isSoftwareGl ? 0.8 : 1);

      group.visible = effectiveSplit > 0.015;
      group.position.set(posX, posY, posZ);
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

      if (mat) {
        mat.opacity = smallOpacity;
      }
      if (highlightMat) {
        highlightMat.opacity = 0.2 * clamp01(effectiveSplit);
      }
    });

    // 10. Provider thin forest ring (<Torus radius 1.1, tube 0.01, #47574C>)
    if (providerRingRef.current) {
      providerRingRef.current.visible = ringGrow > 0.01;
      providerRingRef.current.position.set(mainX, mainY + idleBobY, -0.1);
      providerRingRef.current.scale.setScalar(
        Math.max(0.001, ringGrow * (isMobile ? 0.72 : 1.0))
      );
      providerRingRef.current.rotation.set(
        0.22 + tiltRotX * 0.6,
        t * 0.12 + tiltRotY * 0.6,
        0
      );
    }

    // 11. Final CTA 3D ripple: 3 thin sage rings expanding radius 0->3, opacity 0.6->0, 250ms stagger
    if (rippleGroupRef.current) {
      const startMs = finalRippleStartRef.current;
      const isRippling = finalRippleActiveRef.current && startMs !== null;
      rippleGroupRef.current.visible = isRippling;

      if (isRippling && startMs !== null) {
        rippleGroupRef.current.position.set(0, finalImpactYRef.current, 0.1);
        const rippleElapsedMs = nowMs - startMs;
        const ringDurationMs = 950;
        const staggerMs = 250;

        for (let r = 0; r < 3; r += 1) {
          const mesh = rippleMeshRefs.current[r];
          const mat = rippleMatRefs.current[r];
          if (!mesh || !mat) continue;

          const localMs = rippleElapsedMs - r * staggerMs;
          if (localMs <= 0 || localMs >= ringDurationMs) {
            mesh.visible = false;
            mat.opacity = 0;
          } else {
            const p = clamp01(localMs / ringDurationMs);
            const eased = 1 - Math.pow(1 - p, 2.2);
            const radius = Math.max(0.001, lerp(0.01, 3.0, eased));
            mesh.visible = true;
            mesh.scale.setScalar(radius);
            mat.opacity = lerp(0.6, 0, p);
          }
        }
      }
    }
  });

  return (
    <>
      {/* Studio environment reflections (low intensity) with zero-404 fallback */}
      <EnvErrorBoundary fallback={<ProceduralStudioEnvironment />}>
        <Suspense fallback={<ProceduralStudioEnvironment />}>
          <Environment preset="studio" environmentIntensity={0.38} />
        </Suspense>
      </EnvErrorBoundary>

      {/* Warm key light #FFF4E6 from upper left, cool sage rim light from behind */}
      <hemisphereLight args={['#EAEAE4', '#DDDAD3', 0.45]} />
      <directionalLight
        position={[-4.5, 5.5, 4.5]}
        intensity={2.1}
        color="#FFF4E6"
      />
      <directionalLight
        position={[3.8, 2.2, -5.0]}
        intensity={1.7}
        color="#A4B7AB"
      />

      {/* Hero-only soft contact shadow */}
      <group ref={contactShadowGroupRef}>
        <ContactShadows
          opacity={0.25}
          blur={3}
          scale={5.5}
          far={4}
          resolution={256}
          frames={1}
          color="#47574C"
        />
      </group>

      {/* Main Serenity Drop */}
      <group ref={mainGroupRef}>
        <mesh geometry={dropGeometry}>
          <DropMaterial
            color="#A4B7AB"
            usePhysicalFallback={usePhysicalFallback}
            isSoftwareGl={isSoftwareGl}
            materialRef={(mat) => {
              mainMatRef.current = mat;
            }}
          />
        </mesh>
        {/* Inner white highlight sphere at 20% opacity in upper third */}
        <mesh geometry={highlightGeometry} position={[-0.14, 0.24, 0.24]}>
          <meshBasicMaterial
            ref={mainHighlightMatRef}
            color="#FFFFFF"
            transparent
            opacity={0.2}
            depthWrite={false}
          />
        </mesh>
      </group>

      {/* Three category-tinted smaller drops */}
      {CATEGORY_ORDER.map((catId, index) => (
        <group
          key={catId}
          ref={(el) => {
            smallGroupRefs.current[index] = el;
          }}
          visible={false}
        >
          <mesh geometry={dropGeometry}>
            <DropMaterial
              color={SMALL_DROP_TINTS[catId]}
              usePhysicalFallback={usePhysicalFallback}
              isSoftwareGl={isSoftwareGl}
              materialRef={(mat) => {
                smallMatRefs.current[index] = mat;
              }}
            />
          </mesh>
          <mesh geometry={highlightGeometry} position={[-0.14, 0.24, 0.24]}>
            <meshBasicMaterial
              ref={(el) => {
                smallHighlightMatRefs.current[index] = el;
              }}
              color="#FFFFFF"
              transparent
              opacity={0.2}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}

      {/* Provider thin forest ring */}
      <Torus
        ref={providerRingRef}
        args={[1.1, 0.01, 24, 96]}
        visible={false}
      >
        <meshStandardMaterial
          color="#47574C"
          roughness={0.35}
          metalness={0.15}
        />
      </Torus>

      {/* Final CTA 3 expanding sage rings on a flat plane facing the camera */}
      <group ref={rippleGroupRef} visible={false}>
        {[0, 1, 2].map((ringIdx) => (
          <mesh
            key={ringIdx}
            ref={(el) => {
              rippleMeshRefs.current[ringIdx] = el;
            }}
            geometry={rippleGeometry}
            visible={false}
          >
            <meshBasicMaterial
              ref={(el) => {
                rippleMatRefs.current[ringIdx] = el;
              }}
              color="#A4B7AB"
              transparent
              opacity={0}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}
      </group>
    </>
  );
}

export default function SerenityDropScene({
  sectionRefs,
  hoveredCategoryId,
  isMobile,
  isSoftwareGl,
  onFinalRippleTrigger,
}: SerenityDropSceneProps) {
  const invalidateRef = useRef<(() => void) | null>(null);
  const hoveredCategoryIdRef = useRef<CategoryCardId | null>(hoveredCategoryId);
  hoveredCategoryIdRef.current = hoveredCategoryId;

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
      invalidateRef.current?.();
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
      <Canvas
        frameloop="demand"
        dpr={dpr}
        camera={{ fov: 32, position: [0, 0, 8], near: 0.1, far: 50 }}
        gl={{
          alpha: true,
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
        }}
      >
        <SerenityDropContent
          scrollRef={scrollRef}
          sectionRefs={sectionRefs}
          hoveredCategoryIdRef={hoveredCategoryIdRef}
          isMobile={isMobile}
          isSoftwareGl={isSoftwareGl}
          onFinalRippleTrigger={onFinalRippleTrigger}
          invalidateRef={invalidateRef}
        />
      </Canvas>
    </div>
  );
}
