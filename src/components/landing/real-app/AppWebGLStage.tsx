import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  ACCENT_EVENT_NAME,
  loadSavedAccent,
  type AccentChangeDetail,
} from "../../../utils/accentEngine";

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

function parseColor(rgb: string | null, fb: [number, number, number]): THREE.Color {
  if (!rgb) return new THREE.Color(fb[0] / 255, fb[1] / 255, fb[2] / 255);
  const parts = rgb.split(",").map((x) => Math.max(0, Math.min(255, Number(x.trim()))));
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return new THREE.Color(fb[0] / 255, fb[1] / 255, fb[2] / 255);
  }
  const col = new THREE.Color(parts[0] / 255, parts[1] / 255, parts[2] / 255);
  const hsl = { h: 0, s: 0, l: 0 };
  col.getHSL(hsl);
  return new THREE.Color().setHSL(hsl.h, hsl.s, Math.max(0.24, Math.min(0.84, hsl.l)));
}

interface AppWebGLStageProps {
  isPlaying: boolean;
  showOrb: boolean;
}

export function AppWebGLStage({ isPlaying, showOrb }: AppWebGLStageProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const bgCanvasRef = useRef<HTMLCanvasElement>(null);
  const orbCanvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  const propsRef = useRef({ isPlaying, showOrb });
  propsRef.current = { isPlaying, showOrb };

  useEffect(() => {
    const wrap = wrapRef.current;
    const bgCanvas = bgCanvasRef.current;
    const orbCanvas = orbCanvasRef.current;
    if (!wrap || !bgCanvas || !orbCanvas) return;

    let bgRenderer: THREE.WebGLRenderer;
    let orbRenderer: THREE.WebGLRenderer;
    try {
      bgRenderer = new THREE.WebGLRenderer({ canvas: bgCanvas, alpha: true, antialias: false, powerPreference: "low-power" });
      orbRenderer = new THREE.WebGLRenderer({ canvas: orbCanvas, alpha: true, antialias: true, powerPreference: "low-power" });
    } catch {
      setFailed(true);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    bgRenderer.setPixelRatio(Math.min(dpr, 1.15));
    orbRenderer.setPixelRatio(dpr);
    orbRenderer.outputColorSpace = THREE.SRGBColorSpace;

    const saved = loadSavedAccent();
    const targetA = parseColor(saved?.primaryRgb ?? null, [112, 134, 214]);
    const targetB = parseColor(saved?.secondaryRgb ?? null, [76, 94, 168]);

    const bgScene = new THREE.Scene();
    const bgCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const bgUni = {
      uTime: { value: 2.0 },
      uEnergy: { value: 0.42 },
      uBass: { value: 0.34 },
      uOpacity: { value: 0.42 },
      uColorA: { value: targetA.clone() },
      uColorB: { value: targetB.clone() },
    };
    const bgGeo = new THREE.PlaneGeometry(2, 2);
    const bgMat = new THREE.ShaderMaterial({
      vertexShader: BACKDROP_VERT,
      fragmentShader: BACKDROP_FRAG,
      uniforms: bgUni,
      transparent: true,
      depthWrite: false,
    });
    bgScene.add(new THREE.Mesh(bgGeo, bgMat));

    const orbScene = new THREE.Scene();
    const orbCam = new THREE.PerspectiveCamera(32, 1, 0.1, 40);
    orbCam.position.z = 5.4;
    const orbUni = {
      uTime: { value: 1.5 },
      uBass: { value: 0.34 },
      uMid: { value: 0.28 },
      uTreble: { value: 0.24 },
      uColorA: { value: targetA.clone() },
      uColorB: { value: targetB.clone() },
    };
    const orbGeo = new THREE.SphereGeometry(0.96, 64, 64);
    const orbMat = new THREE.ShaderMaterial({
      vertexShader: ORB_VERT,
      fragmentShader: ORB_FRAG,
      uniforms: orbUni,
      transparent: true,
    });
    const orbMesh = new THREE.Mesh(orbGeo, orbMat);
    orbMesh.position.y = 0.2;
    orbScene.add(orbMesh);

    const resize = () => {
      const w = Math.max(1, wrap.clientWidth);
      const h = Math.max(1, wrap.clientHeight);
      bgRenderer.setSize(w, h, false);
      orbRenderer.setSize(w, h, false);
      orbCam.aspect = w / h;
      orbCam.position.z = w / h < 1.25 ? 6.2 : 5.2;
      orbCam.updateProjectionMatrix();
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduced = motionQuery.matches;
    let inView = true;
    let rafId: number | null = null;
    let elapsed = 2.0;
    let last = performance.now();

    const renderOnce = (dt: number) => {
      elapsed += dt;
      const playing = propsRef.current.isPlaying;
      const energyScale = playing ? 1 : 0.25;
      const bass = (0.28 + 0.16 * Math.sin(elapsed * 1.4)) * energyScale;
      const mid = (0.22 + 0.12 * Math.sin(elapsed * 1.9 + 1.0)) * energyScale;
      const treble = (0.2 + 0.12 * Math.cos(elapsed * 2.5)) * energyScale;

      bgUni.uTime.value = elapsed;
      bgUni.uBass.value = bass;
      bgUni.uEnergy.value = bass * 0.5 + mid * 0.35 + treble * 0.15;
      bgUni.uColorA.value.lerp(targetA, 0.08);
      bgUni.uColorB.value.lerp(targetB, 0.08);

      orbUni.uTime.value = elapsed * 0.72;
      orbUni.uBass.value = bass;
      orbUni.uMid.value = mid;
      orbUni.uTreble.value = treble;
      orbUni.uColorA.value.lerp(targetA, 0.08);
      orbUni.uColorB.value.lerp(targetB, 0.08);

      bgRenderer.render(bgScene, bgCam);
      if (propsRef.current.showOrb) {
        orbRenderer.render(orbScene, orbCam);
      } else {
        orbRenderer.clear();
      }
    };

    const tick = (now: number) => {
      rafId = null;
      if (!inView || document.hidden || reduced) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      renderOnce(dt);
      rafId = requestAnimationFrame(tick);
    };

    const kick = () => {
      if (!inView || document.hidden || reduced) return;
      if (rafId === null) {
        last = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    renderOnce(0);
    kick();

    const io = new IntersectionObserver(
      (entries) => {
        inView = entries.some((e) => e.isIntersecting);
        if (inView) kick();
      },
      { rootMargin: "150px" }
    );
    io.observe(wrap);

    const onAccent = (e: Event) => {
      const detail = (e as CustomEvent<AccentChangeDetail>).detail;
      targetA.copy(parseColor(detail?.mode === "custom" ? detail.primaryRgb : null, [112, 134, 214]));
      targetB.copy(parseColor(detail?.mode === "custom" ? detail.secondaryRgb : null, [76, 94, 168]));
      if (reduced || !inView) {
        bgUni.uColorA.value.copy(targetA);
        bgUni.uColorB.value.copy(targetB);
        orbUni.uColorA.value.copy(targetA);
        orbUni.uColorB.value.copy(targetB);
        renderOnce(0);
      }
    };
    const onMotion = (e: MediaQueryListEvent) => {
      reduced = e.matches;
      kick();
    };
    const onVis = () => {
      if (!document.hidden) kick();
    };

    window.addEventListener(ACCENT_EVENT_NAME, onAccent);
    motionQuery.addEventListener("change", onMotion);
    document.addEventListener("visibilitychange", onVis);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener(ACCENT_EVENT_NAME, onAccent);
      motionQuery.removeEventListener("change", onMotion);
      document.removeEventListener("visibilitychange", onVis);
      bgGeo.dispose();
      bgMat.dispose();
      orbGeo.dispose();
      orbMat.dispose();
      bgRenderer.dispose();
      orbRenderer.dispose();
    };
  }, []);

  if (failed) {
    return (
      <div
        ref={wrapRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 55% 42%, rgba(var(--cover-rgb), 0.25), transparent 62%)",
        }}
      />
    );
  }

  return (
    <div ref={wrapRef} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <canvas ref={bgCanvasRef} className="absolute inset-0 h-full w-full" />
      <canvas
        ref={orbCanvasRef}
        className={`absolute inset-0 h-full w-full transition-opacity duration-500 ${
          showOrb ? "opacity-90" : "opacity-0"
        }`}
      />
    </div>
  );
}
