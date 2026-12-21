import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  ACCENT_EVENT_NAME,
  loadSavedAccent,
  type AccentChangeDetail,
} from "../../utils/accentEngine";

function parseRgbToColor(rgb: string | null, fallbackHex: [number, number, number]): THREE.Color {
  if (!rgb) return new THREE.Color(fallbackHex[0] / 255, fallbackHex[1] / 255, fallbackHex[2] / 255);
  const parts = rgb.split(",").map((n) => Math.max(0, Math.min(255, Number(n.trim()))));
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return new THREE.Color(fallbackHex[0] / 255, fallbackHex[1] / 255, fallbackHex[2] / 255);
  }
  const col = new THREE.Color(parts[0] / 255, parts[1] / 255, parts[2] / 255);
  const hsl = { h: 0, s: 0, l: 0 };
  col.getHSL(hsl);
  const safeLight = Math.max(0.24, Math.min(0.82, hsl.l));
  return new THREE.Color().setHSL(hsl.h, hsl.s, safeLight);
}

const BACKDROP_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const BACKDROP_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uEnergy;
  uniform float uBass;
  uniform float uOpacity;
  uniform vec3 uColorA;
  uniform vec3 uColorB;

  varying vec2 vUv;

  void main() {
    vec2 uv = vUv;
    float t = uTime * 0.28;

    float w1 = sin(uv.x * 3.1 + t + sin(uv.y * 2.4 - t * 0.7));
    float w2 = cos(uv.x * 2.2 - t * 0.8 + cos(uv.y * 3.2 + t * 0.5));
    float w3 = sin((uv.x + uv.y) * 4.0 + t * 1.15);

    float flow = smoothstep(-0.6, 1.1, (w1 * 0.45 + w2 * 0.35 + w3 * 0.2));
    float waveBand = exp(-pow((uv.y - 0.52 + w1 * (0.14 + uBass * 0.1)) * 3.2, 2.0));

    vec3 col = mix(uColorA, uColorB, flow);
    float glow = (flow * 0.32 + waveBand * (0.45 + uEnergy * 0.42));

    float vig = 1.0 - smoothstep(0.18, 0.94, distance(uv, vec2(0.54, 0.42)));
    float alpha = glow * vig * uOpacity;

    gl_FragColor = vec4(col * 0.95, clamp(alpha, 0.0, 0.44));
  }
`;

const ORB_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uBass;
  uniform float uMid;

  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying float vDisplacement;
  varying vec3 vLocalPos;

  float gyroid(vec3 p) {
    return dot(sin(p), cos(p.yzx));
  }

  float fbmWave(vec3 p, float t) {
    float n = 0.0;
    n += 0.55 * gyroid(p * 1.9 + vec3(t * 0.65, -t * 0.45, t * 0.35));
    n += 0.30 * gyroid(p * 3.4 - vec3(t * 0.9, t * 0.6, -t * 0.5));
    n += 0.15 * gyroid(p * 6.0 + vec3(-t * 1.2, t * 0.8, t * 0.7));
    return n;
  }

  void main() {
    vec3 dir = normalize(position);
    float amp = 0.09 + uBass * 0.22 + uMid * 0.08;
    float d = fbmWave(dir, uTime);
    vec3 displaced = position + normal * (d * amp);

    float eps = 0.02;
    vec3 tangent = normalize(cross(dir, abs(dir.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
    vec3 bitangent = normalize(cross(dir, tangent));
    vec3 p1 = normalize(dir + tangent * eps);
    vec3 p2 = normalize(dir + bitangent * eps);
    vec3 v1 = p1 * (length(position) + fbmWave(p1, uTime) * amp);
    vec3 v2 = p2 * (length(position) + fbmWave(p2, uTime) * amp);
    vec3 smoothNorm = normalize(cross(v1 - displaced, v2 - displaced));

    vDisplacement = d;
    vLocalPos = dir;
    vNormal = normalize(normalMatrix * smoothNorm);
    vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
    vViewPos = -mvPos.xyz;

    gl_Position = projectionMatrix * mvPos;
  }
`;

const ORB_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uBass;
  uniform float uTreble;
  uniform vec3 uColorA;
  uniform vec3 uColorB;

  varying vec3 vNormal;
  varying vec3 vViewPos;
  varying float vDisplacement;
  varying vec3 vLocalPos;

  void main() {
    vec3 N = normalize(vNormal);
    vec3 V = normalize(vViewPos);
    float ndotv = clamp(dot(N, V), 0.0, 1.0);

    float fresnel = pow(1.0 - ndotv, 2.6);
    float innerRim = pow(1.0 - ndotv, 1.35);

    float band = 0.5 + 0.5 * sin(vLocalPos.y * 4.2 + vLocalPos.x * 2.8 + vDisplacement * 2.8 + uTime * 0.9);
    vec3 deepCore = vec3(0.05, 0.052, 0.058);
    vec3 silkGlow = mix(uColorA, uColorB, band);

    vec3 L = normalize(vec3(-0.6, 0.85, 0.9));
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 42.0);

    vec3 color = deepCore;
    color = mix(color, silkGlow * 0.72, innerRim * (0.55 + uBass * 0.35));
    color += silkGlow * fresnel * (1.15 + uBass * 0.65);
    color += vec3(1.0) * spec * (0.38 + uTreble * 0.45);

    float alpha = clamp(0.76 + fresnel * 0.24, 0.0, 1.0);
    gl_FragColor = vec4(color, alpha);
  }
`;

interface WaveOrbHeroProps {
  children?: React.ReactNode;
}

export function WaveOrbHero({ children }: WaveOrbHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const bgCanvasRef = useRef<HTMLCanvasElement>(null);
  const orbCanvasRef = useRef<HTMLCanvasElement>(null);
  const [userPaused, setUserPaused] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const userPausedRef = useRef(false);
  const resumeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    userPausedRef.current = userPaused;
    resumeRef.current?.();
  }, [userPaused]);

  useEffect(() => {
    const section = sectionRef.current;
    const bgCanvas = bgCanvasRef.current;
    const orbCanvas = orbCanvasRef.current;
    if (!section || !bgCanvas || !orbCanvas) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = motionQuery.matches;

    let bgRenderer: THREE.WebGLRenderer;
    let orbRenderer: THREE.WebGLRenderer;
    try {
      bgRenderer = new THREE.WebGLRenderer({ canvas: bgCanvas, alpha: true, antialias: false, powerPreference: "low-power" });
      orbRenderer = new THREE.WebGLRenderer({ canvas: orbCanvas, alpha: true, antialias: true, powerPreference: "low-power" });
    } catch {
      setWebglFailed(true);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    bgRenderer.setPixelRatio(Math.min(dpr, 1.25));
    orbRenderer.setPixelRatio(dpr);
    orbRenderer.outputColorSpace = THREE.SRGBColorSpace;

    // Canonical Obsidian resting palette: --cover-rgb (112,134,214) & --cover-rgb-2 (76,94,168)
    const saved = loadSavedAccent();
    const targetColorA = parseRgbToColor(saved?.primaryRgb ?? null, [112, 134, 214]);
    const targetColorB = parseRgbToColor(saved?.secondaryRgb ?? null, [76, 94, 168]);
    const colorA = targetColorA.clone();
    const colorB = targetColorB.clone();

    // Backdrop scene
    const bgScene = new THREE.Scene();
    const bgCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const bgUniforms = {
      uTime: { value: 1.2 },
      uEnergy: { value: 0.42 },
      uBass: { value: 0.35 },
      uOpacity: { value: 0.46 },
      uColorA: { value: colorA.clone() },
      uColorB: { value: colorB.clone() },
    };
    const bgGeo = new THREE.PlaneGeometry(2, 2);
    const bgMat = new THREE.ShaderMaterial({
      vertexShader: BACKDROP_VERT,
      fragmentShader: BACKDROP_FRAG,
      uniforms: bgUniforms,
      transparent: true,
      depthWrite: false,
    });
    bgScene.add(new THREE.Mesh(bgGeo, bgMat));

    // Orb scene
    const orbScene = new THREE.Scene();
    const orbCamera = new THREE.PerspectiveCamera(32, 1, 0.1, 40);
    orbCamera.position.z = 5.4;

    const orbUniforms = {
      uTime: { value: 1.8 },
      uBass: { value: 0.34 },
      uMid: { value: 0.28 },
      uTreble: { value: 0.24 },
      uColorA: { value: colorA.clone() },
      uColorB: { value: colorB.clone() },
    };
    const segments = window.innerWidth < 768 ? 64 : 112;
    const orbGeo = new THREE.SphereGeometry(1.06, segments, segments);
    const orbMat = new THREE.ShaderMaterial({
      vertexShader: ORB_VERT,
      fragmentShader: ORB_FRAG,
      uniforms: orbUniforms,
      transparent: true,
    });
    const orbMesh = new THREE.Mesh(orbGeo, orbMat);
    orbMesh.position.y = 0.08;
    orbScene.add(orbMesh);

    const resize = () => {
      const w = section.clientWidth || window.innerWidth;
      const h = section.clientHeight || 620;
      bgRenderer.setSize(w, h, false);
      orbRenderer.setSize(w, h, false);
      const aspect = w / h;
      orbCamera.aspect = aspect;
      orbCamera.position.z = aspect < 1.1 ? 6.4 : 5.2;
      orbCamera.updateProjectionMatrix();
    };
    resize();

    let pointerX = 0;
    let pointerY = 0;
    const onPointerMove = (e: PointerEvent) => {
      const rect = section.getBoundingClientRect();
      pointerX = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      pointerY = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
    };

    const renderFrame = (elapsed: number) => {
      const bass = 0.26 + 0.14 * Math.sin(elapsed * 1.15) + 0.08 * Math.cos(elapsed * 2.1);
      const mid = 0.22 + 0.12 * Math.sin(elapsed * 1.65 + 1.2);
      const treble = 0.2 + 0.12 * Math.cos(elapsed * 2.4 + 0.7);
      const energy = bass * 0.5 + mid * 0.35 + treble * 0.15;

      bgUniforms.uTime.value = elapsed;
      bgUniforms.uBass.value = bass;
      bgUniforms.uEnergy.value = energy;
      bgUniforms.uColorA.value.lerp(targetColorA, 0.06);
      bgUniforms.uColorB.value.lerp(targetColorB, 0.06);

      orbUniforms.uTime.value = elapsed * 0.72;
      orbUniforms.uBass.value = bass;
      orbUniforms.uMid.value = mid;
      orbUniforms.uTreble.value = treble;
      orbUniforms.uColorA.value.lerp(targetColorA, 0.06);
      orbUniforms.uColorB.value.lerp(targetColorB, 0.06);

      orbMesh.rotation.y += (pointerX * 0.28 - orbMesh.rotation.y) * 0.04;
      orbMesh.rotation.x += (pointerY * 0.2 - orbMesh.rotation.x) * 0.04;

      bgRenderer.render(bgScene, bgCamera);
      orbRenderer.render(orbScene, orbCamera);
    };

    let rafId: number | null = null;
    let lastTime = performance.now();
    let elapsed = 2.4;
    let isVisible = true;

    const shouldRun = () => isVisible && !document.hidden && !reducedMotion && !userPausedRef.current;

    const tick = (now: number) => {
      rafId = null;
      if (!shouldRun()) return;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;
      renderFrame(elapsed);
      rafId = requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      if (shouldRun()) {
        if (rafId === null) {
          lastTime = performance.now();
          rafId = requestAnimationFrame(tick);
        }
      } else if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };
    resumeRef.current = syncLoop;

    // Paint initial frame immediately (even under reduced-motion)
    renderFrame(elapsed);
    syncLoop();

    // Pause heavy WebGL rendering when off-screen via contentvisibilityautostatechange (with IO fallback)
    const onCvChange = (e: Event) => {
      const skipped = (e as Event & { skipped?: boolean }).skipped;
      isVisible = !skipped;
      syncLoop();
    };
    let io: IntersectionObserver | null = null;
    if ("contentVisibility" in document.documentElement.style) {
      section.addEventListener("contentvisibilityautostatechange", onCvChange);
    } else {
      io = new IntersectionObserver(
        (entries) => {
          isVisible = entries.some((entry) => entry.isIntersecting);
          syncLoop();
        },
        { rootMargin: "200px" }
      );
      io.observe(section);
    }

    const onVisibility = () => syncLoop();
    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      syncLoop();
    };

    const onAccentChange = (e: Event) => {
      const detail = (e as CustomEvent<AccentChangeDetail>).detail;
      if (detail?.mode === "custom" && detail.primaryRgb) {
        targetColorA.copy(parseRgbToColor(detail.primaryRgb, [112, 134, 214]));
        targetColorB.copy(parseRgbToColor(detail.secondaryRgb ?? detail.primaryRgb, [76, 94, 168]));
      } else {
        targetColorA.copy(parseRgbToColor(null, [112, 134, 214]));
        targetColorB.copy(parseRgbToColor(null, [76, 94, 168]));
      }
      if (reducedMotion || userPausedRef.current) {
        bgUniforms.uColorA.value.copy(targetColorA);
        bgUniforms.uColorB.value.copy(targetColorB);
        orbUniforms.uColorA.value.copy(targetColorA);
        orbUniforms.uColorB.value.copy(targetColorB);
        bgRenderer.render(bgScene, bgCamera);
        orbRenderer.render(orbScene, orbCamera);
      }
    };

    window.addEventListener("resize", resize);
    window.addEventListener(ACCENT_EVENT_NAME, onAccentChange);
    section.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    motionQuery.addEventListener("change", onMotionChange);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      section.removeEventListener("contentvisibilityautostatechange", onCvChange);
      io?.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener(ACCENT_EVENT_NAME, onAccentChange);
      section.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibility);
      motionQuery.removeEventListener("change", onMotionChange);
      bgGeo.dispose();
      bgMat.dispose();
      orbGeo.dispose();
      orbMat.dispose();
      bgRenderer.dispose();
      orbRenderer.dispose();
      resumeRef.current = null;
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="wave-stage-defer relative isolate flex min-h-[min(86svh,760px)] w-full flex-col items-center justify-center overflow-hidden px-4 py-20 sm:px-6 lg:px-8"
    >
      {/* Dynamic Obsidian / Accent radial gradient fallback */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-20"
        style={{
          background:
            "radial-gradient(ellipse 68% 58% at 50% 42%, rgba(var(--cover-rgb), 0.22) 0%, rgba(var(--cover-rgb-2), 0.08) 45%, transparent 78%)",
        }}
      />

      {!webglFailed && (
        <>
          <canvas
            ref={bgCanvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
          />
          <canvas
            ref={orbCanvasRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 h-full w-full opacity-85"
          />
        </>
      )}

      {/* Subtle bottom fade into page canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-40"
        style={{
          background: "linear-gradient(to bottom, transparent, var(--bg))",
        }}
      />

      {children}

      {/* WCAG 2.2.2 Pause/Play control for continuous ambient animation */}
      {!webglFailed && (
        <button
          type="button"
          onClick={() => setUserPaused((p) => !p)}
          className="absolute bottom-5 right-5 z-20 inline-flex items-center gap-1.5 rounded-full border border-border bg-bg/60 px-3 py-1.5 text-[11px] font-semibold text-muted backdrop-blur-md transition-colors hover:border-border-strong hover:text-fg"
        >
          {userPaused ? (
            <>
              <svg className="h-3.5 w-3.5" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
                <path d="M240,128a15.74,15.74,0,0,1-7.6,13.51L88.32,229.65a16,16,0,0,1-16.2.3A15.86,15.86,0,0,1,64,216.13V39.87a15.86,15.86,0,0,1,8.12-13.82,16,16,0,0,1,16.2.3L232.4,114.49A15.74,15.74,0,0,1,240,128Z" />
              </svg>
              Запустить анимацию
            </>
          ) : (
            <>
              <svg className="h-3.5 w-3.5" viewBox="0 0 256 256" fill="currentColor" aria-hidden="true">
                <path d="M216,48V208a16,16,0,0,1-16,16H160a16,16,0,0,1-16-16V48a16,16,0,0,1,16-16h40A16,16,0,0,1,216,48ZM96,32H56A16,16,0,0,0,40,48V208a16,16,0,0,0,16,16H96a16,16,0,0,0,16-16V48A16,16,0,0,0,96,32Z" />
              </svg>
              Пауза анимации
            </>
          )}
        </button>
      )}
    </section>
  );
}
