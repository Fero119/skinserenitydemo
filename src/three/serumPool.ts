import {
  CapsuleGeometry,
  Color,
  MeshPhysicalMaterial,
  PlaneGeometry,
  Vector2,
  Vector4,
} from 'three';

export const MAX_SECONDARY_RIPPLES = 15; // 14 crown droplets + 1 rebound collapse
export const MAX_POINTER_RIPPLES = 8; // last 8 pointer / tap ripples

export interface SerumPoolUniforms {
  uImpactCenter: { value: Vector2 };
  uRippleT: { value: number };
  uIdleT: { value: number };
  uIdleAmp: { value: number };
  uPoolOpacity: { value: number };
  uStaticRingMode: { value: number };
  uHasSecRipples: { value: number };
  uSecRipples: { value: Vector4[] };
  uHasPtrRipples: { value: number };
  uPtrRipples: { value: Vector4[] };
}

export interface CrownDropletSpec {
  angle: number;
  radius: number;
  startDist: number;
  landDist: number;
  peakHeight: number;
  launchP: number;
  durationP: number;
}

/**
 * Deterministic crown splash ring specs: 14 droplets for desktop, 8 for phone (< 768px).
 * Radius strictly in [0.03, 0.06] as specified.
 */
export function createCrownDropletSpecs(count: number): CrownDropletSpec[] {
  const specs: CrownDropletSpec[] = [];
  for (let i = 0; i < count; i += 1) {
    // Deterministic golden-ratio-like variation for organic splash symmetry
    const hashA = Math.sin(i * 12.9898 + 1.23) * 43758.5453;
    const randA = hashA - Math.floor(hashA);
    const hashB = Math.sin(i * 78.233 + 4.56) * 43758.5453;
    const randB = hashB - Math.floor(hashB);

    const baseAngle = (i / count) * Math.PI * 2;
    const angleJitter = (randA - 0.5) * (Math.PI / count) * 0.45;
    const radius = 0.03 + randB * 0.03; // [0.03, 0.06]
    const startDist = 0.16 + randA * 0.08;
    const landDist = 0.85 + randB * 0.58;
    const peakHeight = 0.52 + randA * 0.36;
    const launchP = 0.402 + randB * 0.014;
    const durationP = 0.115 + randA * 0.045;

    specs.push({
      angle: baseAngle + angleJitter,
      radius,
      startDist,
      landDist,
      peakHeight,
      launchP,
      durationP,
    });
  }
  return specs;
}

/**
 * PlaneGeometry 14 x 8 units with 256x256 segments (128x128 below 768px).
 * Software WebGL (SwiftShader) steps down to 72x72 so CPU rasterization stays responsive.
 */
export function createSerumPoolGeometry(
  isPhone: boolean,
  isSoftwareGl = false
): PlaneGeometry {
  const segs = isSoftwareGl ? 112 : isPhone ? 128 : 256;
  return new PlaneGeometry(14, 8, segs, segs);
}

/**
 * Rebound column capsule pivoted at its base (y = 0) with height ~0.9 units.
 */
export function createReboundColumnGeometry(): CapsuleGeometry {
  // Capsule total height = length + 2*radius = 0.68 + 0.22 = 0.90
  const geo = new CapsuleGeometry(0.11, 0.68, 12, 24);
  geo.translate(0, 0.45, 0);
  return geo;
}

/**
 * Creates the glossy sage serum pool MeshPhysicalMaterial with onBeforeCompile
 * vertex ripple displacement, exact analytic normals, secondary droplet ripples,
 * faint idle shimmer, and far/side alpha falloff into stone #EAEAE4.
 */
export function createSerumPoolMaterial(isSoftwareGl: boolean): {
  material: MeshPhysicalMaterial;
  uniforms: SerumPoolUniforms;
} {
  const secRipples: Vector4[] = [];
  for (let i = 0; i < MAX_SECONDARY_RIPPLES; i += 1) {
    secRipples.push(new Vector4(0, 0, -1, 0));
  }
  const ptrRipples: Vector4[] = [];
  for (let i = 0; i < MAX_POINTER_RIPPLES; i += 1) {
    ptrRipples.push(new Vector4(0, 0, -1, 0));
  }

  const uniforms: SerumPoolUniforms = {
    uImpactCenter: { value: new Vector2(0, 0) },
    uRippleT: { value: 0 },
    uIdleT: { value: 0 },
    uIdleAmp: { value: 0.004 },
    uPoolOpacity: { value: 1 },
    uStaticRingMode: { value: 0 },
    uHasSecRipples: { value: 0 },
    uSecRipples: { value: secRipples },
    uHasPtrRipples: { value: 0 },
    uPtrRipples: { value: ptrRipples },
  };

  const material = new MeshPhysicalMaterial({
    color: new Color('#CFE0D6'),
    roughness: 0.04,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    transmission: isSoftwareGl ? 0 : 0.6,
    thickness: 0.4,
    ior: 1.36,
    attenuationColor: new Color('#8BA396'),
    attenuationDistance: 1.2,
    envMapIntensity: 0.72,
    transparent: true,
    opacity: isSoftwareGl ? 0.82 : 0.94,
    depthWrite: false,
  });

  material.customProgramCacheKey = () =>
    isSoftwareGl ? 'serum-pool-swgl-v4' : 'serum-pool-gpu-v4';

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uImpactCenter = uniforms.uImpactCenter;
    shader.uniforms.uRippleT = uniforms.uRippleT;
    shader.uniforms.uIdleT = uniforms.uIdleT;
    shader.uniforms.uIdleAmp = uniforms.uIdleAmp;
    shader.uniforms.uPoolOpacity = uniforms.uPoolOpacity;
    shader.uniforms.uStaticRingMode = uniforms.uStaticRingMode;
    shader.uniforms.uHasSecRipples = uniforms.uHasSecRipples;
    shader.uniforms.uSecRipples = uniforms.uSecRipples;
    shader.uniforms.uHasPtrRipples = uniforms.uHasPtrRipples;
    shader.uniforms.uPtrRipples = uniforms.uPtrRipples;

    const vertexHeader = `
      uniform vec2 uImpactCenter;
      uniform float uRippleT;
      uniform float uIdleT;
      uniform float uIdleAmp;
      uniform float uStaticRingMode;
      uniform float uHasSecRipples;
      uniform vec4 uSecRipples[${MAX_SECONDARY_RIPPLES}];
      uniform float uHasPtrRipples;
      uniform vec4 uPtrRipples[${MAX_POINTER_RIPPLES}];
      varying vec2 vPoolUv;
      varying float vRippleCrest;
      varying float vRippleSlope;
      varying float vPtrCrest;
      varying float vPtrSlope;
      varying float vDistFromImpact;

      void evaluateSerumSurface(
        vec2 p,
        out float totalH,
        out float dhdx,
        out float dhdy,
        out float ptrH,
        out float ptrSlope
      ) {
        totalH = 0.0;
        dhdx = 0.0;
        dhdy = 0.0;
        ptrH = 0.0;
        ptrSlope = 0.0;

        // 1. Faint idle shimmer (two slow crossing sine waves, amplitude 0.004)
        if (uIdleAmp > 0.00001) {
          float ph1 = 1.35 * p.x + 0.85 * p.y + 0.55 * uIdleT;
          float ph2 = -1.05 * p.x + 1.25 * p.y + 0.42 * uIdleT;
          totalH += uIdleAmp * (sin(ph1) + sin(ph2));
          dhdx += uIdleAmp * (1.35 * cos(ph1) - 1.05 * cos(ph2));
          dhdy += uIdleAmp * (0.85 * cos(ph1) + 1.25 * cos(ph2));
        }

        // 2. Primary ripple wave from main drop impact
        // height(r, t) = A * sin(k*r - w*t) * exp(-d*r) * exp(-f*t), where k*r < w*t
        // A = 0.12, k = 9.0, w = 6.0, d = 0.35, f = 0.6
        if (uStaticRingMode > 0.5) {
          // Reduced motion still frame: single soft ring around resting drop
          vec2 deltaS = p - uImpactCenter;
          float rS = length(deltaS);
          float r0 = 0.96;
          float widthS = 0.16;
          float diffS = rS - r0;
          float envS = exp(-(diffS * diffS) / (2.0 * widthS * widthS));
          float ampS = 0.055;
          totalH += ampS * envS;
          if (rS > 0.0005) {
            float dhdR = ampS * envS * (-diffS / (widthS * widthS));
            dhdx += dhdR * (deltaS.x / rS);
            dhdy += dhdR * (deltaS.y / rS);
          }
        } else if (uRippleT > 0.0001) {
          const float A = 0.12;
          const float k = 9.0;
          const float w = 6.0;
          const float d = 0.35;
          const float f = 0.6;

          vec2 delta = p - uImpactCenter;
          float r = length(delta);
          float frontDist = w * uRippleT - k * r;

          if (frontDist > 0.0) {
            float env = smoothstep(0.0, 0.55, frontDist);
            float phase = k * r - w * uRippleT;
            float decay = exp(-d * r) * exp(-f * uRippleT);
            float sVal = sin(phase);
            float cVal = cos(phase);

            float hMain = A * sVal * decay * env;
            totalH += hMain;

            if (r > 0.0005) {
              float dhdR = A * decay * env * (k * cVal - d * sVal);
              dhdx += dhdR * (delta.x / r);
              dhdy += dhdR * (delta.y / r);
            }
          }
        }

        // 3. Secondary ripples from crown droplet splashdowns & rebound collapse
        if (uStaticRingMode < 0.5 && uHasSecRipples > 0.5) {
          const float ks = 13.5;
          const float ws = 7.5;
          const float ds = 1.05;
          const float fs = 1.15;

          for (int i = 0; i < ${MAX_SECONDARY_RIPPLES}; i++) {
            vec4 sr = uSecRipples[i];
            float st = sr.z;
            float sAmp = sr.w;
            if (st > 0.001 && sAmp > 0.0001) {
              vec2 sDelta = p - sr.xy;
              float srDist = length(sDelta);
              float sFront = ws * st - ks * srDist;
              if (sFront > 0.0) {
                float sEnv = smoothstep(0.0, 0.45, sFront);
                float sPhase = ks * srDist - ws * st;
                float sDecay = exp(-ds * srDist) * exp(-fs * st);
                float ss = sin(sPhase);
                float sc = cos(sPhase);
                totalH += sAmp * ss * sDecay * sEnv;
                if (srDist > 0.0005) {
                  float sDhdR = sAmp * sDecay * sEnv * (ks * sc - ds * ss);
                  dhdx += sDhdR * (sDelta.x / srDist);
                  dhdy += sDhdR * (sDelta.y / srDist);
                }
              }
            }
          }
        }

        // 4. Interactive pointer / touch ripples (last 8 ripples: A = 0.03, k = 14, decays in 1.5s)
        if (uStaticRingMode < 0.5 && uHasPtrRipples > 0.5) {
          const float kp = 14.0;
          const float wp = 10.5;
          const float dp = 0.85;
          const float fp = 1.15;
          float pDhDx = 0.0;
          float pDhDy = 0.0;

          for (int i = 0; i < ${MAX_POINTER_RIPPLES}; i++) {
            vec4 pr = uPtrRipples[i];
            float pt = pr.z;
            float pAmp = pr.w;
            if (pt > 0.001 && pt < 1.5 && pAmp > 0.0001) {
              vec2 pDelta = p - pr.xy;
              float prDist = length(pDelta);
              float pFront = wp * pt - kp * prDist;
              if (pFront > 0.0) {
                float pEnv = smoothstep(0.0, 0.4, pFront);
                float pEndFade = smoothstep(1.5, 0.95, pt);
                float pPhase = kp * prDist - wp * pt;
                float pDecay = exp(-dp * prDist) * exp(-fp * pt) * pEndFade;
                float ps = sin(pPhase);
                float pc = cos(pPhase);
                float ph = pAmp * ps * pDecay * pEnv;
                totalH += ph;
                ptrH += ph;
                if (prDist > 0.0005) {
                  float pDhdR = pAmp * pDecay * pEnv * (kp * pc - dp * ps);
                  float gX = pDhdR * (pDelta.x / prDist);
                  float gY = pDhdR * (pDelta.y / prDist);
                  dhdx += gX;
                  dhdy += gY;
                  pDhDx += gX;
                  pDhDy += gY;
                }
              }
            }
          }
          ptrSlope = length(vec2(pDhDx, pDhDy));
        }
      }
    `;

    shader.vertexShader = vertexHeader + shader.vertexShader;

    shader.vertexShader = shader.vertexShader.replace(
      '#include <beginnormal_vertex>',
      `
      #include <beginnormal_vertex>
      vPoolUv = uv;
      float serumH = 0.0;
      float serumDhDx = 0.0;
      float serumDhDy = 0.0;
      float serumPtrH = 0.0;
      float serumPtrSlope = 0.0;
      evaluateSerumSurface(position.xy, serumH, serumDhDx, serumDhDy, serumPtrH, serumPtrSlope);
      vRippleCrest = serumH;
      vRippleSlope = length(vec2(serumDhDx, serumDhDy));
      vPtrCrest = serumPtrH;
      vPtrSlope = serumPtrSlope;
      vDistFromImpact = length(position.xy - uImpactCenter);
      objectNormal = normalize(vec3(-serumDhDx, -serumDhDy, 1.0));
      `
    );

    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
      #include <begin_vertex>
      transformed.z += serumH;
      `
    );

    const fragmentHeader = `
      uniform float uPoolOpacity;
      uniform float uStaticRingMode;
      varying vec2 vPoolUv;
      varying float vRippleCrest;
      varying float vRippleSlope;
      varying float vPtrCrest;
      varying float vPtrSlope;
      varying float vDistFromImpact;
    `;

    shader.fragmentShader = fragmentHeader + shader.fragmentShader;

    // Rich translucent sage serum tint with luminous ripple crests and shaded troughs
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <color_fragment>',
      `
      #include <color_fragment>
      // Soft sage pool depth gradient (richer near foreground, melting softly toward stone horizon)
      vec3 sageDepth = vec3(0.42, 0.53, 0.47);
      vec3 sageMid = vec3(0.62, 0.72, 0.66);
      float depthMix = smoothstep(0.88, 0.18, vPoolUv.y);
      diffuseColor.rgb = mix(diffuseColor.rgb, mix(sageMid, sageDepth, depthMix * 0.55), 0.72);

      // Subtle concentric caustics & shadow depth on ripple crests/troughs
      float crestPos = clamp(vRippleCrest * 8.5, 0.0, 1.0);
      float troughNeg = clamp(-vRippleCrest * 9.5, 0.0, 1.0);
      float slopeRim = clamp(vRippleSlope * 0.65, 0.0, 0.65);

      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.28, 0.38, 0.32), troughNeg * 0.52);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.95, 0.98, 0.95), crestPos * 0.58 + slopeRim * 0.34);

      // Delicate luminous halo on the reduced-motion single static ring
      if (uStaticRingMode > 0.5) {
        float ringBand = exp(-pow((vDistFromImpact - 0.96) / 0.14, 2.0));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.96, 0.98, 0.96), ringBand * 0.55);
      }
      `
    );

    // Subtle sage pool tint + crisp translucent ripple crests & troughs after lighting/clearcoat
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
      // Preserve real physical clearcoat highlights while giving the shallow pool clear sage-serum body (linear space)
      vec3 serumBody = mix(vec3(0.44, 0.54, 0.48), vec3(0.30, 0.40, 0.34), smoothstep(0.88, 0.12, vPoolUv.y));
      outgoingLight = mix(outgoingLight, serumBody, 0.56);

      // Sculpt concentric wave crests (sunlit pearl-white) and troughs (clear translucent sage-forest refraction)
      float outCrest = clamp(vRippleCrest * 12.0 + max(vPtrCrest, 0.0) * 44.0, 0.0, 1.0);
      float outTrough = clamp(-vRippleCrest * 14.0 + max(-vPtrCrest, 0.0) * 48.0, 0.0, 1.0);
      float outSlope = clamp(vRippleSlope * 0.75 + vPtrSlope * 1.1, 0.0, 0.85);
      // Apply crest pearl highlight only where not in a trough so trough shadow rings stay crisp
      float crestRim = clamp(outCrest * 0.72 + outSlope * (1.0 - outTrough) * 0.35, 0.0, 0.9);
      outgoingLight = mix(outgoingLight, vec3(1.18, 1.24, 1.18), crestRim);
      outgoingLight = mix(outgoingLight, vec3(0.08, 0.15, 0.11), outTrough * 0.68);

      // Reduced-motion single soft ring halo around the resting drop
      if (uStaticRingMode > 0.5) {
        float ringCrest = exp(-pow((vDistFromImpact - 0.96) / 0.11, 2.0));
        float ringTrough = exp(-pow((vDistFromImpact - 1.14) / 0.12, 2.0));
        outgoingLight = mix(outgoingLight, vec3(1.12, 1.18, 1.14), ringCrest * 0.62);
        outgoingLight = mix(outgoingLight, vec3(0.13, 0.21, 0.16), ringTrough * 0.48);
      }

      #include <opaque_fragment>
      float farFade = smoothstep(1.0, 0.64, vPoolUv.y);
      float sideFade = smoothstep(0.0, 0.14, vPoolUv.x) * smoothstep(1.0, 0.86, vPoolUv.x);
      float poolAlpha = farFade * sideFade * uPoolOpacity;
      gl_FragColor.a *= poolAlpha;
      `
    );
  };

  return { material, uniforms };
}

/**
 * Rebound serum column MeshPhysicalMaterial with top neck-pinch deformation
 * so the upper tip gracefully narrows as the new drop pinches off.
 */
export function createReboundColumnMaterial(isSoftwareGl: boolean): {
  material: MeshPhysicalMaterial;
  pinchUniform: { value: number };
} {
  const pinchUniform = { value: 0 };

  const material = new MeshPhysicalMaterial({
    color: new Color(isSoftwareGl ? '#9EB4A7' : '#CFE0D6'),
    roughness: 0.05,
    metalness: 0,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    transmission: isSoftwareGl ? 0 : 0.88,
    thickness: 0.5,
    ior: 1.34,
    attenuationColor: new Color('#7F9B8C'),
    attenuationDistance: 0.85,
    envMapIntensity: isSoftwareGl ? 0.9 : 1.3,
    transparent: true,
    opacity: isSoftwareGl ? 0.88 : 1.0,
  });

  material.customProgramCacheKey = () =>
    isSoftwareGl ? 'rebound-col-swgl-v2' : 'rebound-col-gpu-v2';

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uNeckPinch = pinchUniform;
    shader.vertexShader = 'uniform float uNeckPinch;\n' + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
      #include <begin_vertex>
      float hNorm = clamp(position.y / 0.9, 0.0, 1.0);
      // Base flares softly into pool; upper neck narrows as drop pinches off
      float baseFlare = 1.0 + 0.55 * pow(1.0 - hNorm, 2.4);
      float neckZone = exp(-pow((hNorm - 0.72) / 0.19, 2.0));
      float tipBulb = exp(-pow((hNorm - 0.94) / 0.12, 2.0)) * 0.28 * (1.0 - uNeckPinch * 0.6);
      float radialFactor = baseFlare * (1.0 - 0.68 * uNeckPinch * neckZone) + tipBulb;
      transformed.x *= radialFactor;
      transformed.z *= radialFactor;
      `
    );
  };

  return { material, pinchUniform };
}
