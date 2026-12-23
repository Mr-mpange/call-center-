import React, { useEffect, useMemo, useRef, useState } from "react";
import { cappedPeakScale, ventraFrameScale, ventraImageShift } from "./scrollMotion";
import { StageBackdrop, type SceneId } from "./StageBackdrop";

/* ==========================================================================
   1. Ventra-inspired Interleaved Split-Letter Morph
      Characters from the outgoing phrase lift & dissolve while incoming
      characters rise & lock into place with staggered per-letter timing,
      creating Ventra's signature interleaved kinetic typography.
   ========================================================================== */

export function SplitLetterMorph({
  phrases,
  intervalMs = 3400,
  className = "",
  size = "hero",
}: {
  phrases: readonly string[];
  intervalMs?: number;
  className?: string;
  size?: "hero" | "showcase";
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState<number | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (reducedMotion || phrases.length < 2) return;
    let clearPrevTimer: number | undefined;
    const id = window.setInterval(() => {
      setActiveIndex((curr) => {
        setPrevIndex(curr);
        clearPrevTimer = window.setTimeout(() => setPrevIndex(null), 920);
        return (curr + 1) % phrases.length;
      });
    }, intervalMs);

    return () => {
      window.clearInterval(id);
      if (clearPrevTimer) window.clearTimeout(clearPrevTimer);
    };
  }, [intervalMs, phrases.length, reducedMotion]);

  const activePhrase = phrases[activeIndex] ?? "";
  const prevPhrase = prevIndex !== null ? phrases[prevIndex] : null;

  if (reducedMotion) {
    return (
      <span className={`mp-mkt-morph mp-mkt-morph--${size} ${className}`} aria-label={activePhrase}>
        <span className="mp-mkt-morph-static">{activePhrase}</span>
      </span>
    );
  }

  return (
    <span className={`mp-mkt-morph mp-mkt-morph--${size} ${className}`} aria-label={activePhrase}>
      {/* Outgoing interleaved layer */}
      {prevPhrase !== null && (
        <span
          key={`out-${prevIndex}-${activeIndex}`}
          className="mp-mkt-morph-layer mp-mkt-morph-layer--out"
          aria-hidden="true"
        >
          {Array.from(prevPhrase ?? "").map((ch, idx) => (
            <span
              key={idx}
              className="mp-mkt-morph-char mp-mkt-morph-char--out"
              style={{ animationDelay: `${Math.min(idx * 24, 380)}ms` }}
            >
              {ch === " " ? "\u00A0" : ch}
            </span>
          ))}
        </span>
      )}

      {/* Incoming active layer */}
      <span
        key={`in-${activeIndex}`}
        className="mp-mkt-morph-layer mp-mkt-morph-layer--in"
        aria-hidden="true"
      >
        {Array.from(activePhrase).map((ch, idx) => (
          <span
            key={idx}
            className="mp-mkt-morph-char mp-mkt-morph-char--in"
            style={{ animationDelay: `${Math.min(idx * 26 + 40, 440)}ms` }}
          >
            {ch === " " ? "\u00A0" : ch}
          </span>
        ))}
      </span>
    </span>
  );
}

/* ==========================================================================
   2. Scroll-triggered Kinetic Word Reveal ("Time to show off some." beat)
   ========================================================================== */

export function KineticInterstitial({
  eyebrow,
  words,
  italicWord,
  morphPhrases,
}: {
  eyebrow: string;
  words: readonly string[];
  italicWord: string;
  morphPhrases: readonly string[];
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      aria-label={`${words.join(" ")} ${italicWord}`}
      className={`mp-mkt-interstitial mp-mkt-grain ${visible ? "is-revealed" : ""}`}
    >
      <div className="mp-mkt-interstitial-inner">
        <p className="mp-mkt-mono mp-mkt-interstitial-eyebrow">{eyebrow}</p>
        <p className="mp-mkt-interstitial-line">
          {words.map((word, idx) => (
            <React.Fragment key={word + idx}>
              <span className="mp-mkt-word-rise" style={{ transitionDelay: `${idx * 75}ms` }}>
                {word}
              </span>{" "}
            </React.Fragment>
          ))}
          <span
            className="mp-mkt-word-rise mp-mkt-interstitial-italic"
            style={{ transitionDelay: `${words.length * 75 + 40}ms` }}
          >
            {italicWord}
          </span>
        </p>

        <div className="mp-mkt-interstitial-morph-row">
          <span className="mp-mkt-mono mp-mkt-interstitial-tag">LIVE CAPABILITY STREAM</span>
          <SplitLetterMorph phrases={morphPhrases} intervalMs={3000} size="showcase" />
        </div>
      </div>
    </section>
  );
}

/* ==========================================================================
   3. Ventra #verdicts — one pinned 450vh stage with two editorial beats
      Beat 1 (left):  "Every business gets calls. / We keep every conversation in one place."
      Beat 2 (right): "What Mpange offers. / Built to make every customer call impossible to miss."
      Behind them: a WebGL city of extruded blocks (perspective camera, fog,
      three-point lighting) whose field rises with scroll, then four service
      pillars rise one after another with accent light beams and floating labels.
      Rebuilt from Ventra's shipped scene parameters (grid, rise timing, camera,
      lighting, fog, label layout and beat timing).
   ========================================================================== */

type VerdictCopy = { header: string; sub: string };

const VERDICT_PILLARS: readonly VerdictCopy[] = [
  { header: "Voice & IVR", sub: "Inbound, outbound and smart call routing for every team." },
  {
    header: "Support Workspace",
    sub: "Contacts, tickets and team queues in one shared workspace.",
  },
  {
    header: "AI Voice (Emerging)",
    sub: "Kiswahili STT/TTS. NileAGI API-tested; live AI call routing under verification.",
  },
  { header: "Reporting", sub: "Verified workloads and complete call records for managers." },
];

const CITY_BG = "#070d19";
const PROJECTORS = [
  { gx: -5, gz: 2 },
  { gx: -2, gz: 0 },
  { gx: 2, gz: 3 },
  { gx: 5, gz: 1 },
];

type Tile = {
  x: number;
  z: number;
  target: number;
  riseStart: number;
  riseSpan: number;
  projector: number;
};

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOutCubic = (v: number) => 1 - Math.pow(1 - clamp01(v), 3);
const smooth = (a: number, b: number, v: number) => {
  const r = clamp01((v - a) / (b - a));
  return r * r * (3 - 2 * r);
};
const easeInOutCubic = (v: number) => (v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2);

function buildTiles(compact: boolean): { tiles: Tile[]; projectors: [number, number][] } {
  const A = compact ? 13 : 17;
  const extraX = compact ? 0 : 5;
  const extraZ = compact ? 0 : 2;
  const proj = compact
    ? PROJECTORS.map((e) => ({ gx: Math.round(0.6 * e.gx), gz: Math.round(0.7 * e.gz) }))
    : PROJECTORS;
  const half = (A - 1) / 2;
  const raw: { gx: number; gz: number; x: number; z: number; dist: number }[] = [];
  let maxDist = 0;
  for (let i = 0; i < A + extraX; i++) {
    for (let j = 0; j < A + extraZ; j++) {
      const gx = i - half;
      const gz = j - half;
      const x = 1.4 * gx;
      const z = 1.4 * gz;
      const dist = Math.hypot(x, z);
      if (gx <= half && gz <= half) maxDist = Math.max(maxDist, dist);
      raw.push({ gx, gz, x, z, dist });
    }
  }
  const tiles: Tile[] = raw.map((t) => {
    let projector = -1;
    for (let k = 0; k < proj.length; k++) {
      if (t.gx === proj[k]!.gx && t.gz === proj[k]!.gz) projector = k;
    }
    const s = 43758.5453 * Math.sin(127.1 * t.gx + 311.7 * t.gz);
    const rnd = s - Math.floor(s);
    return {
      x: t.x,
      z: t.z,
      target: projector >= 0 ? 4.4 : 0.08 + 0.85 * Math.pow(rnd, 6),
      riseStart: projector >= 0 ? 0.4 + 0.145 * projector : (t.dist / maxDist) * 0.16,
      riseSpan: projector >= 0 ? 0.18 : 0.16,
      projector,
    };
  });
  return { tiles, projectors: proj.map((e) => [1.4 * e.gx, 1.4 * e.gz]) };
}

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/** Minimal column-major 4x4 helpers (enough for a perspective look-at camera). */
type V3 = [number, number, number];
const vSub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const vCross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const vDot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const vNorm = (a: V3): V3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
function lookAtMatrix(eye: V3, target: V3): number[] {
  const z = vNorm(vSub(eye, target));
  const x = vNorm(vCross([0, 1, 0], z));
  const y = vCross(z, x);
  return [
    x[0],
    y[0],
    z[0],
    0,
    x[1],
    y[1],
    z[1],
    0,
    x[2],
    y[2],
    z[2],
    0,
    -vDot(x, eye),
    -vDot(y, eye),
    -vDot(z, eye),
    1,
  ];
}
function perspectiveMatrix(fovDeg: number, aspect: number, near: number, far: number): number[] {
  const f = 1 / Math.tan((fovDeg * Math.PI) / 360);
  const nf = 1 / (near - far);
  return [
    f / aspect,
    0,
    0,
    0,
    0,
    f,
    0,
    0,
    0,
    0,
    (far + near) * nf,
    -1,
    0,
    0,
    2 * far * near * nf,
    0,
  ];
}
function mulMat(a: number[], b: number[]): number[] {
  const o = new Array<number>(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++) {
      let s = 0;
      for (let k = 0; k < 4; k++) s += a[k * 4 + r]! * b[c * 4 + k]!;
      o[c * 4 + r] = s;
    }
  return o;
}

function CityScene({
  progressRef,
  compact,
  reduced,
  onReady,
}: {
  progressRef: React.MutableRefObject<number>;
  compact: boolean;
  reduced: boolean;
  onReady: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const labelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const readyRef = useRef(onReady);
  readyRef.current = onReady;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    if (!gl) {
      readyRef.current();
      return;
    }

    const { tiles, projectors } = buildTiles(compact);
    const projHeights = [0, 0, 0, 0];

    // --- geometry: unit box, y from 0..1, per-vertex baked colour like Ventra ---
    const hx = 0.525;
    const faces: { n: V3; v: [number, number, number][] }[] = [
      {
        n: [0, 1, 0],
        v: [
          [-hx, 1, -hx],
          [-hx, 1, hx],
          [hx, 1, hx],
          [hx, 1, -hx],
        ],
      },
      {
        n: [1, 0, 0],
        v: [
          [hx, 0, -hx],
          [hx, 1, -hx],
          [hx, 1, hx],
          [hx, 0, hx],
        ],
      },
      {
        n: [-1, 0, 0],
        v: [
          [-hx, 0, hx],
          [-hx, 1, hx],
          [-hx, 1, -hx],
          [-hx, 0, -hx],
        ],
      },
      {
        n: [0, 0, 1],
        v: [
          [hx, 0, hx],
          [hx, 1, hx],
          [-hx, 1, hx],
          [-hx, 0, hx],
        ],
      },
      {
        n: [0, 0, -1],
        v: [
          [-hx, 0, -hx],
          [-hx, 1, -hx],
          [hx, 1, -hx],
          [hx, 0, -hx],
        ],
      },
    ];
    const bg = hexToRgb(CITY_BG);
    const bone = hexToRgb("#f2efe8");
    const top = hexToRgb("#faf8f3");
    const data: number[] = [];
    const indices: number[] = [];
    let vi = 0;
    for (const f of faces) {
      for (const v of f.v) {
        const l = Math.pow(v[1], 0.7);
        let c: [number, number, number] = [
          bg[0]! + (bone[0]! - bg[0]!) * l,
          bg[1]! + (bone[1]! - bg[1]!) * l,
          bg[2]! + (bone[2]! - bg[2]!) * l,
        ];
        if (v[1] > 0.99 && f.n[1] === 1) c = top;
        data.push(v[0], v[1], v[2], f.n[0], f.n[1], f.n[2], c[0], c[1], c[2]);
      }
      indices.push(vi, vi + 1, vi + 2, vi, vi + 2, vi + 3);
      vi += 4;
    }
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    const ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

    const vs = gl.createShader(gl.VERTEX_SHADER)!;
    gl.shaderSource(
      vs,
      [
        "attribute vec3 aPos;",
        "attribute vec3 aNormal;",
        "attribute vec3 aColor;",
        "uniform mat4 uVP;",
        "uniform vec3 uOffset;",
        "uniform float uHeight;",
        "uniform vec3 uCam;",
        "varying vec3 vNormal;",
        "varying vec3 vColor;",
        "varying float vDepth;",
        "void main(){",
        "  vec3 p = vec3(aPos.x + uOffset.x, aPos.y * uHeight, aPos.z + uOffset.z);",
        "  vNormal = aNormal; vColor = aColor; vDepth = distance(p, uCam);",
        "  gl_Position = uVP * vec4(p, 1.0);",
        "}",
      ].join("\n"),
    );
    gl.compileShader(vs);
    const fs = gl.createShader(gl.FRAGMENT_SHADER)!;
    gl.shaderSource(
      fs,
      [
        "precision mediump float;",
        "varying vec3 vNormal;",
        "varying vec3 vColor;",
        "varying float vDepth;",
        "uniform float uFogNear;",
        "uniform float uFogFar;",
        "uniform vec3 uBg;",
        "void main(){",
        "  vec3 n = normalize(vNormal);",
        "  vec3 amb = vec3(0.227, 0.30, 0.42) * 1.7;",
        "  vec3 key = vec3(1.0, 0.965, 0.91) * 2.6 * max(dot(n, normalize(vec3(6.0, 12.0, 8.0))), 0.0);",
        "  vec3 fill = vec3(0.16, 0.42, 1.0) * 1.45 * max(dot(n, normalize(vec3(-9.0, 2.0, 3.0))), 0.0);",
        "  vec3 rim = vec3(0.55, 0.72, 1.0) * 0.9 * max(dot(n, normalize(vec3(9.0, 3.0, -2.0))), 0.0);",
        "  vec3 lit = vColor * (amb + key + fill + rim) / 3.14159265;",
        "  float fog = smoothstep(uFogNear, uFogFar, vDepth);",
        "  gl_FragColor = vec4(mix(lit, uBg, fog), 1.0);",
        "}",
      ].join("\n"),
    );
    gl.compileShader(fs);
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      readyRef.current();
      return;
    }
    gl.useProgram(prog);
    const aPos = gl.getAttribLocation(prog, "aPos");
    const aNormal = gl.getAttribLocation(prog, "aNormal");
    const aColor = gl.getAttribLocation(prog, "aColor");
    const uVP = gl.getUniformLocation(prog, "uVP");
    const uOffset = gl.getUniformLocation(prog, "uOffset");
    const uHeight = gl.getUniformLocation(prog, "uHeight");
    const uCam = gl.getUniformLocation(prog, "uCam");
    gl.uniform1f(gl.getUniformLocation(prog, "uFogNear"), compact ? 13 : 14);
    gl.uniform1f(gl.getUniformLocation(prog, "uFogFar"), compact ? 26 : 28);
    gl.uniform3f(gl.getUniformLocation(prog, "uBg"), bg[0]!, bg[1]!, bg[2]!);
    const stride = 9 * 4;
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(aNormal);
    gl.vertexAttribPointer(aNormal, 3, gl.FLOAT, false, stride, 12);
    gl.enableVertexAttribArray(aColor);
    gl.vertexAttribPointer(aColor, 3, gl.FLOAT, false, stride, 24);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.CULL_FACE);

    let disposed = false;
    let raf = 0;
    let visible = true;
    let announced = false;
    const start = performance.now();
    const dpr = () => Math.min(window.devicePixelRatio || 1, compact ? 1.6 : 2);

    const resize = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const d = dpr();
      if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) {
        canvas.width = Math.round(w * d);
        canvas.height = Math.round(h * d);
      }
    };

    const project = (vp: number[], p: V3, w: number, h: number) => {
      const x = vp[0]! * p[0]! + vp[4]! * p[1]! + vp[8]! * p[2]! + vp[12]!;
      const y = vp[1]! * p[0]! + vp[5]! * p[1]! + vp[9]! * p[2]! + vp[13]!;
      const wv = vp[3]! * p[0]! + vp[7]! * p[1]! + vp[11]! * p[2]! + vp[15]!;
      return { x: ((x / wv) * 0.5 + 0.5) * w, y: (1 - ((y / wv) * 0.5 + 0.5)) * h, ndcY: y / wv };
    };

    const render = () => {
      raf = 0;
      if (disposed) return;
      resize();
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      const t = reduced ? 0 : (performance.now() - start) / 1000;
      const r = reduced ? 1 : clamp01(progressRef.current);

      // tile heights
      for (const tile of tiles) {
        const a = easeOutCubic((r - tile.riseStart) / tile.riseSpan);
        const hgt = 0.06 + (tile.target - 0.06) * a;
        (tile as Tile & { h?: number }).h = hgt;
        if (tile.projector >= 0) projHeights[tile.projector] = hgt;
      }

      // camera (Ventra parameters)
      const sway = 0.18 * Math.sin(0.12 * t);
      const activeRaw = Math.max(0, Math.min(3, (r - 0.4) / 0.145));
      const l = Math.max(0, Math.min(3, (r - (0.4 + 0.18)) / 0.145));
      const s = Math.min(3, Math.floor(l));
      const c = easeInOutCubic(clamp01(l - s));
      const px = projectors[s]![0] + (projectors[Math.min(s + 1, 3)]![0] - projectors[s]![0]) * c;
      const pz = projectors[s]![1] + (projectors[Math.min(s + 1, 3)]![1] - projectors[s]![1]) * c;
      const active = compact ? s + c : activeRaw;

      let eye: V3;
      let vp: number[];
      let lookTarget: V3 = [0, 0.7 + 0.4 * r, -2];
      const proj = perspectiveMatrix(34, w / Math.max(1, h), 0.1, 120);
      if (compact) {
        const e = smooth(0.34, 0.55, r);
        const lookY = 0.7 + 0.35 * r + 1.7 * e;
        let o = px * e;
        for (let k = 0; k < 2; k++) {
          eye = [10 + px * e + sway, 12.5 + 0.5 * r, 13.5];
          const view = lookAtMatrix(eye, [o, lookY, -2]);
          vp = mulMat(proj, view);
          const pr = project(vp, [px, 4.86, pz], w, h);
          o += 3 * ((pr.x / w) * 2 - 1) * e;
        }
        eye = [10 + px * e + sway, 12.5 + 0.5 * r, 13.5];
        lookTarget = [o, lookY, -2];
        vp = mulMat(proj, lookAtMatrix(eye, lookTarget));
      } else {
        eye = [12 - 1.1 * r + sway, 14 + 0.7 * r, 15.5];
        vp = mulMat(proj, lookAtMatrix(eye, [0, 0.7 + 0.4 * r, -2]));
      }

      gl.uniformMatrix4fv(uVP, false, new Float32Array(vp!));
      gl.uniform3f(uCam, eye![0], eye![1], eye![2]);
      for (const tile of tiles) {
        gl.uniform3f(uOffset, tile.x, 0, tile.z);
        gl.uniform1f(uHeight, (tile as Tile & { h?: number }).h ?? 0.06);
        gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
      }

      const camRightRef: V3 = vNorm(vCross(vSub(lookTarget, eye!), [0, 1, 0]));
      // labels: project a point 1.7 world units above each pillar top
      const copyWorldW = compact ? 2.7 : 3;
      for (let i = 0; i < projectors.length; i++) {
        const el = labelRefs.current[i];
        if (!el) continue;
        const ph = projHeights[i] ?? 0;
        const [x, z] = projectors[i] ?? [0, 0];
        let anchorY = 1.7;
        if (compact) {
          const test = project(vp!, [x, ph + anchorY, z], w, h);
          if (test.ndcY > 0.6) {
            let lo = -1.2;
            let hi = 1.7;
            for (let k = 0; k < 8; k++) {
              const mid = (lo + hi) / 2;
              if (project(vp!, [x, ph + mid, z], w, h).ndcY > 0.6) hi = mid;
              else lo = mid;
            }
            anchorY = lo;
          }
        }
        const p = project(vp!, [x, ph + anchorY, z], w, h);
        const pTop = project(vp!, [x, ph, z], w, h);
        // Billboard: offset along the camera's right vector, not world X.
        const camRight = camRightRef;
        const pSide = project(
          vp!,
          [
            x + camRight[0] * copyWorldW,
            ph + anchorY + camRight[1] * copyWorldW,
            z + camRight[2] * copyWorldW,
          ],
          w,
          h,
        );
        const scale = Math.hypot(pSide.x - p.x, pSide.y - p.y) / el.offsetWidth || 1;
        const reveal = smooth(3.168, 4.224, ph);
        const dist = Math.abs(active - i);
        const base = compact ? 0 : 0.62;
        const focus = base + (1 - base) * smooth(compact ? 0.72 : 1.15, 0, dist);
        const flicker = 0.97 + 0.03 * Math.sin(t * (7 + i) + i);
        const op = reveal * focus * flicker;
        el.style.opacity = String(op);
        el.style.transform =
          "translate(-50%, -50%) translate(" +
          p.x.toFixed(1) +
          "px, " +
          p.y.toFixed(1) +
          "px) scale(" +
          scale.toFixed(4) +
          ")";
        const beam = el.parentElement?.querySelector<HTMLElement>('[data-beam="' + i + '"]');
        if (beam) {
          const beamTop = project(vp!, [x, ph + 4.2, z], w, h);
          const beamW = Math.abs(project(vp!, [x + 1.15, ph + 4.2, z], w, h).x - beamTop.x) * 2;
          const beamH = Math.max(0, pTop.y - beamTop.y);
          beam.style.width = beamW.toFixed(1) + "px";
          beam.style.height = beamH.toFixed(1) + "px";
          beam.style.transform =
            "translate(-50%, 0) translate(" +
            beamTop.x.toFixed(1) +
            "px, " +
            beamTop.y.toFixed(1) +
            "px)";
          beam.style.opacity = String(0.28 * reveal * (0.55 + 0.45 * focus) * flicker * 1.0);
          const glow = el.parentElement?.querySelector<HTMLElement>('[data-glow="' + i + '"]');
          if (glow) {
            const gw = Math.abs(project(vp!, [x + 1.1, ph, z], w, h).x - pTop.x) * 2.4;
            glow.style.width = gw.toFixed(1) + "px";
            glow.style.height = (gw * 0.42).toFixed(1) + "px";
            glow.style.transform =
              "translate(-50%, -50%) translate(" +
              pTop.x.toFixed(1) +
              "px, " +
              pTop.y.toFixed(1) +
              "px)";
            glow.style.opacity = String(0.34 * reveal * focus * 1.6);
          }
        }
      }

      if (!announced) {
        announced = true;
        readyRef.current();
      }
      if (!reduced && visible) raf = window.requestAnimationFrame(render);
    };

    const kick = () => {
      if (!raf && !disposed) raf = window.requestAnimationFrame(render);
    };
    const io = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      if (visible) kick();
    });
    io.observe(canvas);
    const onScroll = () => kick();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    kick();
    // reduced motion: re-render once fonts are ready
    document.fonts?.ready.then(() => kick()).catch(() => undefined);

    return () => {
      disposed = true;
      if (raf) window.cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      // Do not lose the context here: React reuses the same <canvas> when the
      // scene re-runs (e.g. compact toggles on mobile), and a lost context stays lost.
      gl.disable(gl.DEPTH_TEST);
    };
  }, [compact, reduced, progressRef]);

  return (
    <div className="mp-mkt-city" aria-hidden="true">
      <canvas key={compact ? "compact" : "wide"} ref={canvasRef} className="mp-mkt-city-canvas" />
      {VERDICT_PILLARS.map((_, i) => (
        <span key={"b" + i} className="mp-mkt-city-beam" data-beam={i} />
      ))}
      {VERDICT_PILLARS.map((_, i) => (
        <span key={"g" + i} className="mp-mkt-city-glow" data-glow={i} />
      ))}
      {VERDICT_PILLARS.map((p, i) => (
        <div
          key={p.header}
          ref={(el) => {
            labelRefs.current[i] = el;
          }}
          className="mp-mkt-city-label"
        >
          <strong>
            {p.header.split(" ").slice(0, -1).join(" ")}{" "}
            <span className="mp-mkt-city-label-last">{p.header.split(" ").slice(-1)[0]}</span>
          </strong>
          <span>{p.sub}</span>
        </div>
      ))}
    </div>
  );
}

function beat1State(e: number) {
  const opacity =
    e < 0.03
      ? 0
      : e < 0.13
        ? (e - 0.03) / 0.1
        : e < 0.32
          ? 1
          : e < 0.44
            ? 1 - (e - 0.32) / 0.12
            : 0;
  const y = e < 0.03 ? 1.6 : e < 0.13 ? 1.6 * (1 - (e - 0.03) / 0.1) : 0;
  return { opacity: clamp01(opacity), y };
}
function beat2State(e: number) {
  const opacity = e < 0.46 ? 0 : e < 0.58 ? (e - 0.46) / 0.12 : 1;
  const y = e < 0.46 ? 1.6 : e < 0.58 ? 1.6 * (1 - (e - 0.46) / 0.12) : 0;
  return { opacity: clamp01(opacity), y };
}

export function EditorialVerdictsStage() {
  const trackRef = useRef<HTMLElement | null>(null);
  const progressRef = useRef(0);
  const beat1Ref = useRef<HTMLDivElement | null>(null);
  const beat2Ref = useRef<HTMLDivElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [compact, setCompact] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const mqCompact = window.matchMedia("(max-width: 767px)");
    const mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setCompact(mqCompact.matches);
      setReducedMotion(mqReduce.matches);
    };
    sync();
    mqCompact.addEventListener("change", sync);
    mqReduce.addEventListener("change", sync);
    return () => {
      mqCompact.removeEventListener("change", sync);
      mqReduce.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const e = clamp01(-rect.top / scrollable);
      progressRef.current = e;
      const b1 = beat1State(e);
      const b2 = beat2State(e);
      if (beat1Ref.current) {
        beat1Ref.current.style.opacity = String(b1.opacity);
        beat1Ref.current.style.transform = "translateY(" + b1.y.toFixed(3) + "rem)";
      }
      if (beat2Ref.current) {
        beat2Ref.current.style.opacity = String(b2.opacity);
        beat2Ref.current.style.transform = "translateY(" + b2.y.toFixed(3) + "rem)";
      }
      if (glowRef.current) {
        glowRef.current.style.transform =
          "translateX(calc(-50% + " + (6 * Math.sin(e * Math.PI)).toFixed(2) + "vw))";
      }
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reducedMotion]);

  if (reducedMotion) {
    return (
      <section className="mp-mkt-verdicts-static" aria-label="Why Mpange Call Center">
        <div className="mp-mkt-verdicts-static-inner">
          <p className="mp-mkt-verdicts-label">What we build</p>
          <div className="mp-mkt-verdicts-static-block">
            <h2 className="mp-mkt-verdict-h2">Every business gets calls.</h2>
            <p className="mp-mkt-verdict-sub">
              We keep every conversation in{" "}
              <span className="mp-mkt-verdict-italic">one place.</span>
            </p>
          </div>
          <div className="mp-mkt-verdicts-static-block">
            <h2 className="mp-mkt-verdict-h2">What Mpange offers.</h2>
            <p className="mp-mkt-verdict-sub">
              Built to make every customer call{" "}
              <span className="mp-mkt-verdict-italic">impossible to miss.</span>
            </p>
            <ul className="mp-mkt-verdict-static-list">
              {VERDICT_PILLARS.map((p) => (
                <li key={p.header}>
                  <strong>{p.header}</strong>
                  <span>{p.sub}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section ref={trackRef} className="mp-mkt-verdicts-track" aria-label="Why Mpange Call Center">
      <div className="mp-mkt-verdicts-sticky">
        <div className="mp-mkt-verdicts-vignette" aria-hidden="true" />
        <div className="mp-mkt-verdicts-noise" aria-hidden="true" />
        <div ref={glowRef} className="mp-mkt-verdicts-glow" aria-hidden="true">
          <div className="mp-mkt-verdicts-glow-inner" />
        </div>

        <div
          ref={beat1Ref}
          className="mp-mkt-verdict-beat mp-mkt-verdict-beat--left"
          style={{ opacity: 0, transform: "translateY(1.6rem)" }}
        >
          <h2 className="mp-mkt-verdict-h2">Every business gets calls.</h2>
          <p className="mp-mkt-verdict-sub">
            We keep every conversation in <span className="mp-mkt-verdict-italic">one place.</span>
          </p>
        </div>

        <div
          ref={beat2Ref}
          className="mp-mkt-verdict-beat mp-mkt-verdict-beat--right"
          style={{ opacity: 0, transform: "translateY(1.6rem)" }}
        >
          <h2 className="mp-mkt-verdict-h2">What Mpange offers.</h2>
          <p className="mp-mkt-verdict-sub">
            Built to make every customer call{" "}
            <span className="mp-mkt-verdict-italic">impossible to miss.</span>
          </p>
        </div>

        <div
          className="mp-mkt-verdicts-scene"
          style={{ opacity: ready ? 1 : 0 }}
          aria-hidden="true"
        >
          <CityScene
            progressRef={progressRef}
            compact={compact}
            reduced={false}
            onReady={() => setReady(true)}
          />
        </div>

        <ul className="mp-mkt-sr-only">
          {VERDICT_PILLARS.map((p) => (
            <li key={p.header}>
              {p.header}: {p.sub}
            </li>
          ))}
        </ul>

        <div className="mp-mkt-verdicts-bottomfade" aria-hidden="true" />
        <p className="mp-mkt-verdicts-label mp-mkt-verdicts-label--pinned">What we build</p>
      </div>
    </section>
  );
}

/* ==========================================================================
   4. Monumental Numbered Showcase ("01 / 02 / 03 / 04" Ventra #work style)
      Extruded 3D display numerals + realistic Mpange browser UI previews
      strictly grounded in repo-verified capabilities.
   ========================================================================== */

export type ProductPillar = {
  num: string;
  tag: string;
  title: string;
  badge?: string;
  summary: string;
  capabilities: string[];
  honestNote?: string;
  previewDomain: string;
  previewKind: "voice" | "workspace" | "ai" | "analytics";
};

const PRODUCT_SCENES: Record<ProductPillar["previewKind"], SceneId> = {
  voice: "product-01-voice",
  workspace: "product-02-workspace",
  ai: "product-03-ai",
  analytics: "product-04-analytics",
};

function ProductBrowserFrame({
  kind,
  domain,
}: {
  kind: ProductPillar["previewKind"];
  domain: string;
}) {
  return (
    <div className="mp-mkt-browser-frame">
      <div className="mp-mkt-browser-chrome">
        <span className="mp-mkt-browser-dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="mp-mkt-mono mp-mkt-browser-url">{domain}</span>
        <span className="mp-mkt-mono mp-mkt-browser-status">LIVE WORKSPACE UI</span>
      </div>

      <div className="mp-mkt-browser-body">
        {kind === "voice" && (
          <div className="mp-mkt-ui-grid">
            <div className="mp-mkt-ui-card">
              <span className="mp-mkt-mono mp-mkt-ui-kicker">INBOUND ROUTING · IVR</span>
              <strong>+255 Business Line · Greeting Active</strong>
              <div className="mp-mkt-ui-pills">
                <span>Press 1 · Support</span>
                <span>Press 2 · Orders</span>
                <span>Press 0 · Operator</span>
              </div>
              <div className="mp-mkt-ui-routing">
                <span className="mp-mkt-ui-dot" />
                <span>Sequential / Simultaneous Ring → Human Agents</span>
              </div>
            </div>
            <div className="mp-mkt-ui-card">
              <span className="mp-mkt-mono mp-mkt-ui-kicker">CALL CONTROLS</span>
              <ul className="mp-mkt-ui-list">
                <li>Active call monitoring &amp; historical records</li>
                <li>Voicemail capture &amp; scheduled callbacks</li>
                <li>Outbound dialing from operator browser</li>
              </ul>
            </div>
          </div>
        )}

        {kind === "workspace" && (
          <div className="mp-mkt-ui-grid">
            <div className="mp-mkt-ui-card">
              <span className="mp-mkt-mono mp-mkt-ui-kicker">
                CUSTOMER RECORD · UNIFIED HISTORY
              </span>
              <strong>Contact Timeline &amp; Escalation</strong>
              <div className="mp-mkt-ui-timeline">
                <div>
                  <span>CALL</span> Incoming support call linked to contact
                </div>
                <div>
                  <span>TICKET</span> Follow-up assigned to Tier-2 queue
                </div>
                <div>
                  <span>NOTE</span> Outcome logged for next operator
                </div>
              </div>
            </div>
            <div className="mp-mkt-ui-card">
              <span className="mp-mkt-mono mp-mkt-ui-kicker">TEAM &amp; QUEUE DESK</span>
              <ul className="mp-mkt-ui-list">
                <li>Centralized contacts &amp; conversation history</li>
                <li>Queue, campaign &amp; team management</li>
                <li>Customer feedback &amp; follow-up activities</li>
              </ul>
            </div>
          </div>
        )}

        {kind === "ai" && (
          <div className="mp-mkt-ui-grid">
            <div className="mp-mkt-ui-card">
              <span
                className="mp-mkt-mono mp-mkt-ui-kicker"
                style={{ color: "var(--mp-blue-bright)" }}
              >
                EMERGING CAPABILITY · NILEAGI INTEGRATION
              </span>
              <strong>Kiswahili STT / TTS &amp; Call Wrap-Up</strong>
              <div className="mp-mkt-ui-timeline">
                <div>
                  <span>STT/TTS</span> Kiswahili speech recognition &amp; synthesis
                </div>
                <div>
                  <span>SUMMARY</span> Automated post-call summary draft
                </div>
                <div>
                  <span>TASKS</span> Human-reviewed follow-up items
                </div>
              </div>
            </div>
            <div className="mp-mkt-ui-card mp-mkt-ui-card--notice">
              <span className="mp-mkt-mono mp-mkt-ui-kicker">VERIFICATION STATUS</span>
              <p>
                Documented API-level backend tests are in place for NileAGI. Live AI telephone
                routing is still under verification and not advertised as fully operational.
              </p>
            </div>
          </div>
        )}

        {kind === "analytics" && (
          <div className="mp-mkt-ui-grid">
            <div className="mp-mkt-ui-card">
              <span className="mp-mkt-mono mp-mkt-ui-kicker">
                OPERATIONS OVERVIEW · VERIFIED RECORDS
              </span>
              <strong>Manager Visibility Without Guesswork</strong>
              <div className="mp-mkt-ui-bars" aria-hidden="true">
                <span style={{ height: "54%" }} />
                <span style={{ height: "78%" }} />
                <span style={{ height: "64%" }} />
                <span style={{ height: "90%" }} />
                <span style={{ height: "72%" }} />
                <span style={{ height: "84%" }} />
              </div>
              <span
                className="mp-mkt-mono"
                style={{ color: "var(--mp-text-light-muted)", fontSize: "10px" }}
              >
                LIVE WORKSPACE RECORDS ONLY · NO INVENTED BENCHMARKS
              </span>
            </div>
            <div className="mp-mkt-ui-card">
              <span className="mp-mkt-mono mp-mkt-ui-kicker">TRACKED VIEWS</span>
              <ul className="mp-mkt-ui-list">
                <li>Call activity &amp; active queue visibility</li>
                <li>Customer interaction history by contact</li>
                <li>Agent workload &amp; ticket follow-up status</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function MonumentalProductShowcase({ pillars }: { pillars: readonly ProductPillar[] }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const stageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [revealed, setRevealed] = useState<Record<number, boolean>>({ 0: true });

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const all: Record<number, boolean> = {};
      pillars.forEach((_, i) => (all[i] = true));
      setRevealed(all);
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const idxAttr = entry.target.getAttribute("data-pillar-index");
          if (idxAttr !== null && entry.isIntersecting) {
            const idx = Number(idxAttr);
            setRevealed((prev) => (prev[idx] ? prev : { ...prev, [idx]: true }));
            setActiveIdx(idx);
          }
        });
      },
      { threshold: 0.2 },
    );

    itemRefs.current.forEach((el) => {
      if (el) io.observe(el);
    });

    return () => io.disconnect();
  }, [pillars]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      stageRefs.current.forEach((stage) => {
        if (!stage) return;
        const rect = stage.getBoundingClientRect();
        const travel = Math.max(1, window.innerHeight + rect.height);
        const progress = Math.min(1, Math.max(0, (window.innerHeight - rect.top) / travel));
        const peak = cappedPeakScale(stage.offsetWidth, window.innerWidth - 16);
        const scale = ventraFrameScale(progress, peak);
        stage.style.transform = `scale(${scale.toFixed(4)})`;
        const media = stage.querySelector<HTMLElement>(".mp-mkt-scene-media");
        if (media) {
          media.style.transform = `translate3d(0, ${ventraImageShift(progress).toFixed(2)}%, 0) scale(1.07)`;
        }
      });
    };
    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pillars]);

  return (
    <div className="mp-mkt-showcase-list">
      {pillars.map((pillar, idx) => {
        const isRevealed = Boolean(revealed[idx]);
        const isFocused = activeIdx === idx;
        return (
          <article
            key={pillar.num}
            ref={(el) => {
              itemRefs.current[idx] = el;
            }}
            data-pillar-index={idx}
            onMouseEnter={() => setActiveIdx(idx)}
            onFocus={() => setActiveIdx(idx)}
            className={`mp-mkt-showcase-row ${isRevealed ? "is-revealed" : ""} ${isFocused ? "is-focused" : ""}`}
          >
            <div className="mp-mkt-showcase-header">
              <p className="mp-mkt-extruded-num" aria-hidden="true">
                {pillar.num}
              </p>

              <div className="mp-mkt-showcase-copy">
                <div className="mp-mkt-showcase-meta">
                  <span className="mp-mkt-mono" style={{ color: "var(--mp-blue-bright)" }}>
                    {pillar.tag}
                  </span>
                  {pillar.badge && <span className="mp-mkt-emerging-pill">{pillar.badge}</span>}
                </div>

                <h3 className="mp-mkt-showcase-title">{pillar.title}</h3>
                <p className="mp-mkt-showcase-summary">{pillar.summary}</p>

                <ul className="mp-mkt-showcase-caps">
                  {pillar.capabilities.map((cap) => (
                    <li key={cap}>{cap}</li>
                  ))}
                </ul>

                {pillar.honestNote && <p className="mp-mkt-showcase-honest">{pillar.honestNote}</p>}
              </div>
            </div>

            <div
              className="mp-mkt-showcase-stage"
              ref={(el) => {
                stageRefs.current[idx] = el;
              }}
            >
              <StageBackdrop scene={PRODUCT_SCENES[pillar.previewKind]} eager={idx === 0}>
                <ProductBrowserFrame kind={pillar.previewKind} domain={pillar.previewDomain} />
              </StageBackdrop>
            </div>
          </article>
        );
      })}
    </div>
  );
}
