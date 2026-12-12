/**
 * A procedural high-bypass turbofan in a cutaway view (three.js), with its sensors labelled where
 * C-MAPSS measures them. It only *shows* state: the numbers come from the model's real outputs.
 *
 * Axis: the engine runs along +x (intake at -x). The nacelle and core casing are cut open on the
 * side that faces the camera, so the fan, compressor, combustor and turbine stages are visible.
 *
 * Interaction: drag to orbit; while idle the camera sways slowly around the view. An exploded view
 * slides the modules apart along the axis and fades the casings; preset views, rotor pause/speed
 * and a reset are driven from the page through the returned API.
 */

import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/** side: label above (-1) or below (1) the point; lane: 1 = near, 2 = farther out (avoids overlaps). */
export type Anchor = { id: string; x: number; r: number; angle: number; side: 1 | -1; lane: 1 | 2 };

/** Where each sensor sits: axial station x, radius r, angle around the axis (0 = toward camera). */
export const ANCHORS: Anchor[] = [
  { id: "Nf", x: -2.45, r: 0.95, angle: 0.55, side: -1, lane: 1 }, // fan speed
  { id: "BPR", x: -1.25, r: 0.95, angle: -0.1, side: 1, lane: 1 }, // bypass ratio, in the bypass duct
  { id: "T24", x: -1.72, r: 0.46, angle: 0.1, side: -1, lane: 2 }, // LPC outlet temperature
  { id: "T30", x: -0.5, r: 0.42, angle: 1.2, side: -1, lane: 1 }, // HPC outlet temperature
  { id: "Ps30", x: -0.42, r: 0.34, angle: -0.15, side: 1, lane: 2 }, // HPC outlet static pressure
  { id: "phi", x: -0.02, r: 0.42, angle: 0.5, side: -1, lane: 2 }, // fuel flow / Ps30
  { id: "W31", x: 0.4, r: 0.46, angle: -0.2, side: 1, lane: 1 }, // HPT coolant bleed
  { id: "W32", x: 1.05, r: 0.58, angle: 0.35, side: -1, lane: 1 }, // LPT coolant bleed
  { id: "T50", x: 1.55, r: 0.6, angle: -0.25, side: 1, lane: 2 }, // LPT outlet temperature
];

export type TwinState = {
  drift: Record<string, number>; // healthy standard deviations, per sensor
  heat: number; // 0..1, hot-section glow (from T50 drift)
  critical: boolean;
};

export type ModuleId = "fan" | "lpc" | "hpc" | "comb" | "hpt" | "lpt" | "nozzle";
export type ModuleNames = Record<ModuleId, { short: string; full: string }>;
export type ViewPreset = "front" | "side" | "back";

/** Exploded-view layout: axial centre x, label radius r, slide dx, label above (-1) or below (1). */
const MODULES: { id: ModuleId; x: number; r: number; dx: number; side: 1 | -1; lane: 1 | 2 | 3 }[] = [
  { id: "fan", x: -2.45, r: 1.22, dx: -1.5, side: -1, lane: 1 },
  { id: "lpc", x: -1.92, r: 0.6, dx: -0.95, side: 1, lane: 1 },
  { id: "hpc", x: -0.95, r: 0.56, dx: -0.4, side: -1, lane: 3 },
  { id: "comb", x: -0.04, r: 0.5, dx: 0.2, side: 1, lane: 2 },
  { id: "hpt", x: 0.41, r: 0.5, dx: 0.75, side: -1, lane: 1 },
  { id: "lpt", x: 1.08, r: 0.68, dx: 1.35, side: 1, lane: 3 },
  { id: "nozzle", x: 2.1, r: 0.3, dx: 2.0, side: -1, lane: 2 },
];

export type EngineScene = {
  update(s: TwinState): void;
  /** Rotor speed multiplier; 0 pauses (the spools coast down). */
  setSpin(mult: number): void;
  setExploded(on: boolean): void;
  view(preset: ViewPreset): void;
  reset(): void;
  setModuleNames(names: ModuleNames): void;
  setActive(on: boolean): void;
  dispose(): void;
};

// The cut: a wedge of the casings removed around the direction of the camera
const VIEW_ANGLE = -0.42; // lathe angle that faces the camera (see anchorPosition)
const CUT_WIDTH = 1.8;
const PHI_START = VIEW_ANGLE + CUT_WIDTH / 2;
const PHI_LEN = Math.PI * 2 - CUT_WIDTH;
const FLOOR_Y = -1.78;

export function status(sigma: number): "ok" | "watch" | "alert" {
  const a = Math.abs(sigma);
  return a >= 2.5 ? "alert" : a >= 1 ? "watch" : "ok";
}

const STATUS_COLOR = { ok: "#cbd5e1", watch: "#f59e0b", alert: "#ef4444" } as const;

function lathe(points: [number, number][], mat: THREE.Material, cut = true, segs = 110): THREE.Mesh {
  const g = new THREE.LatheGeometry(
    points.map(([x, r]) => new THREE.Vector2(r, x)),
    segs,
    cut ? PHI_START : 0,
    cut ? PHI_LEN : Math.PI * 2,
  );
  g.rotateZ(-Math.PI / 2); // lathe height (y) -> engine axis (x)
  const m = new THREE.Mesh(g, mat);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** One blade: radial along y, chord twisted from root to tip (pitch measured from tangential). */
function bladeGeometry(hub: number, tip: number, chordRoot: number, chordTip: number, thick: number,
  pitchRoot: number, pitchTip: number, segs = 6): THREE.BufferGeometry {
  const len = tip - hub;
  const g = new THREE.BoxGeometry(thick, len, 1, 1, segs, 1);
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const t = (v.y + len / 2) / len;
    const chord = chordRoot + (chordTip - chordRoot) * t;
    const a = pitchRoot + (pitchTip - pitchRoot) * t;
    const z = v.z * chord;
    const x = v.x + Math.sin(t * Math.PI) * 0.012 * Math.sign(v.z); // slight camber
    p.setXYZ(i, x * Math.cos(a) + z * Math.sin(a), v.y + hub + len / 2, -x * Math.sin(a) + z * Math.cos(a));
  }
  g.computeVertexNormals();
  return g;
}

function bladeRing(geo: THREE.BufferGeometry, count: number, mat: THREE.Material, x: number, offset = 0) {
  const im = new THREE.InstancedMesh(geo, mat, count);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const axis = new THREE.Vector3(1, 0, 0);
  const one = new THREE.Vector3(1, 1, 1);
  for (let i = 0; i < count; i++) {
    q.setFromAxisAngle(axis, offset + (i * Math.PI * 2) / count);
    m.compose(new THREE.Vector3(x, 0, 0), q, one);
    im.setMatrixAt(i, m);
  }
  im.castShadow = true;
  im.receiveShadow = true;
  return im;
}

function disk(r: number, width: number, x: number, mat: THREE.Material) {
  const g = new THREE.CylinderGeometry(r, r, width, 48);
  g.rotateZ(Math.PI / 2);
  const m = new THREE.Mesh(g, mat);
  m.position.x = x;
  m.castShadow = true;
  return m;
}

/** Lathe angle -> world position (matches lathe() after its rotation). */
function anchorPosition(a: Anchor): THREE.Vector3 {
  const phi = VIEW_ANGLE + a.angle;
  return new THREE.Vector3(a.x, -a.r * Math.sin(phi), a.r * Math.cos(phi));
}

export function createEngineScene(
  host: HTMLElement,
  opts: { motion: boolean; describe: (id: string) => string; onInteract?: () => void },
): EngineScene {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = "block";
  renderer.domElement.style.touchAction = "pan-y"; // vertical swipes still scroll the page on phones
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const target = new THREE.Vector3(-0.25, -0.3, 0);
  const baseCam = new THREE.Vector3(2.6, 1.7, 5.9);

  // ---------- lights ----------
  scene.add(new THREE.HemisphereLight(0xdbe7ff, 0x1a1f29, 0.55));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(3, 6, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -4.5;
  key.shadow.camera.right = 4.5;
  key.shadow.camera.top = 3;
  key.shadow.camera.bottom = -3;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x8fb6ff, 1.1);
  rim.position.set(-5, 2, -4);
  scene.add(rim);

  // ---------- materials ----------
  const titanium = new THREE.MeshStandardMaterial({ color: 0x9aa3ae, metalness: 0.9, roughness: 0.3 });
  const steel = new THREE.MeshStandardMaterial({ color: 0xb5bbc3, metalness: 0.92, roughness: 0.28 });
  const stator = new THREE.MeshStandardMaterial({ color: 0x737b86, metalness: 0.85, roughness: 0.42 });
  const casing = new THREE.MeshStandardMaterial({ color: 0x59616c, metalness: 0.75, roughness: 0.42, side: THREE.DoubleSide });
  const cowl = new THREE.MeshStandardMaterial({ color: 0xe3e6ea, metalness: 0.2, roughness: 0.38, side: THREE.DoubleSide });
  const dark = new THREE.MeshStandardMaterial({ color: 0x3a4049, metalness: 0.8, roughness: 0.5 });
  const spinnerMat = new THREE.MeshStandardMaterial({ color: 0xc9ced5, metalness: 1, roughness: 0.18 });
  const turbine = new THREE.MeshStandardMaterial({
    color: 0x9b8774, metalness: 0.8, roughness: 0.38, emissive: new THREE.Color(0xff4a12), emissiveIntensity: 0.05,
  });
  const flame = new THREE.MeshStandardMaterial({
    color: 0x2a1406, emissive: new THREE.Color(0xff7b26), emissiveIntensity: 1.6, roughness: 0.6,
  });
  const standMat = new THREE.MeshStandardMaterial({ color: 0x2c3846, metalness: 0.55, roughness: 0.55 });
  const hazard = new THREE.MeshStandardMaterial({ color: 0xd6a419, metalness: 0.3, roughness: 0.5 });

  const engine = new THREE.Group();
  const low = new THREE.Group(); // fan, booster, LPT (N1)
  const high = new THREE.Group(); // HPC, HPT (N2)
  engine.add(low, high);
  scene.add(engine);

  // Each module is one group per parent (spinning spool or static frame); the exploded view slides
  // them along x, which a spool's rotation about x leaves untouched.
  const parts: { id: ModuleId; g: THREE.Group }[] = [];
  const mod = (parent: THREE.Object3D, id: ModuleId) => {
    const g = new THREE.Group();
    parent.add(g);
    parts.push({ id, g });
    return g;
  };
  const fanRot = mod(low, "fan");
  const fanStatic = mod(engine, "fan");
  const lpcRot = mod(low, "lpc");
  const hpcRot = mod(high, "hpc");
  const hpcStatic = mod(engine, "hpc");
  const combStatic = mod(engine, "comb");
  const hptRot = mod(high, "hpt");
  const lptRot = mod(low, "lpt");
  const nozzleStatic = mod(engine, "nozzle");
  const DX = Object.fromEntries(MODULES.map((m) => [m.id, m.dx])) as Record<ModuleId, number>;

  // ---------- static structure ----------
  // Nacelle: intake lip -> bypass duct -> exit, back over the outer cowl
  const shells: THREE.Mesh[] = [];
  const shell = (m: THREE.Mesh) => { shells.push(m); engine.add(m); };
  shell(lathe([
    [-2.95, 1.25], [-2.75, 1.2], [-1.3, 1.2], [-0.42, 1.15], [-0.28, 1.19],
    [-0.9, 1.37], [-2.0, 1.42], [-2.78, 1.39], [-2.97, 1.31], [-2.95, 1.25],
  ], cowl));
  // Core casing: splitter -> booster -> HPC (converging) -> combustor -> turbines -> nozzle
  shell(lathe([
    [-2.24, 0.6], [-2.0, 0.6], [-1.62, 0.6], [-1.5, 0.57], [-1.0, 0.5], [-0.46, 0.43], [-0.34, 0.5],
    [0.22, 0.52], [0.58, 0.52], [0.66, 0.56], [1.5, 0.71], [1.78, 0.71], [2.3, 0.56],
  ], casing));
  // Inner flow-path wall of the bypass duct (core cowl), shorter, painted like the nacelle
  shell(lathe([[-2.24, 0.61], [-1.6, 0.66], [-0.6, 0.62], [-0.3, 0.6]], cowl));
  // Tail plug
  nozzleStatic.add(lathe([[1.6, 0.33], [1.95, 0.3], [2.25, 0.19], [2.58, 0.0]], dark, false, 48));
  // Fan outlet guide vanes (bypass) and HPC stators
  fanStatic.add(bladeRing(bladeGeometry(0.66, 1.19, 0.16, 0.2, 0.012, 1.4, 1.35, 3), 40, stator, -1.72));
  // Combustor: an annular liner with the flame inside
  const combustor = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.075, 20, 96), flame);
  combustor.rotation.y = Math.PI / 2;
  combustor.position.x = -0.04;
  combStatic.add(combustor);
  const liner = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.095, 20, 96, PHI_LEN), dark);
  liner.rotation.set(0, Math.PI / 2, 0);
  liner.rotateZ(PHI_START + Math.PI); // torus angle θ maps to lathe angle φ = θ - π after the y turn
  liner.position.x = -0.04;
  combStatic.add(liner);
  const flameLight = new THREE.PointLight(0xff7a2a, 2.2, 2.2, 2);
  flameLight.position.set(-0.04, 0, 0);
  combStatic.add(flameLight);

  // ---------- low-pressure spool ----------
  fanRot.add(lathe([[-3.02, 0], [-2.88, 0.12], [-2.68, 0.24], [-2.48, 0.31], [-2.3, 0.33]], spinnerMat, false, 64));
  fanRot.add(bladeRing(bladeGeometry(0.31, 1.165, 0.3, 0.46, 0.028, 1.15, 0.52, 10), 22, titanium, -2.42));
  fanRot.add(disk(0.33, 0.22, -2.4, steel));
  [-2.06, -1.92, -1.78].forEach((x, i) => {
    lpcRot.add(bladeRing(bladeGeometry(0.36, 0.565, 0.09, 0.1, 0.012, 0.95, 0.72, 3), 34, steel, x, i * 0.05));
    lpcRot.add(disk(0.36, 0.07, x, dark));
  });
  [0.72, 0.9, 1.08, 1.26, 1.44].forEach((x, i) => {
    const tip = 0.53 + i * 0.035;
    lptRot.add(bladeRing(bladeGeometry(0.33, tip, 0.1, 0.11, 0.014, 0.75, 0.55, 3), 52, turbine, x, i * 0.04));
    lptRot.add(disk(0.33, 0.08, x, dark));
  });
  const shaft = new THREE.CylinderGeometry(0.05, 0.05, 3.9, 20);
  shaft.rotateZ(Math.PI / 2);
  const shaftMesh = new THREE.Mesh(shaft, steel);
  shaftMesh.position.x = -0.5;
  low.add(shaftMesh);

  // ---------- high-pressure spool ----------
  for (let i = 0; i < 9; i++) {
    const x = -1.44 + i * 0.122;
    const tip = 0.545 - i * 0.017;
    const hub = 0.3 + i * 0.005;
    hpcRot.add(bladeRing(bladeGeometry(hub, tip, 0.068, 0.072, 0.01, 0.82, 0.64, 3), 42, steel, x, i * 0.03));
    hpcRot.add(disk(hub, 0.05, x, dark));
    hpcStatic.add(bladeRing(bladeGeometry(hub + 0.02, tip + 0.01, 0.05, 0.05, 0.008, 2.3, 2.2, 2), 48, stator, x + 0.06));
  }
  [0.34, 0.48].forEach((x, i) => {
    hptRot.add(bladeRing(bladeGeometry(0.3, 0.49, 0.085, 0.09, 0.016, 0.7, 0.6, 3), 46, turbine, x, i * 0.05));
    hptRot.add(disk(0.3, 0.08, x, dark));
  });
  const hpShaft = new THREE.CylinderGeometry(0.09, 0.09, 2.0, 24);
  hpShaft.rotateZ(Math.PI / 2);
  const hpShaftMesh = new THREE.Mesh(hpShaft, dark);
  hpShaftMesh.position.x = -0.5;
  high.add(hpShaftMesh);

  // ---------- transport stand and floor ----------
  const stand = new THREE.Group();
  const cradle = (x: number, r: number) => {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(r, 0.035, 10, 48, Math.PI), standMat);
    arc.rotation.set(Math.PI, Math.PI / 2, 0); // lower half, in the y-z plane
    arc.position.x = x;
    stand.add(arc);
    for (const z of [-r * 0.82, r * 0.82]) {
      const h = -r * 0.57 - FLOOR_Y;
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, h, 0.07), standMat);
      leg.position.set(x, FLOOR_Y + h / 2, z);
      stand.add(leg);
    }
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, r * 2.2), hazard);
    foot.position.set(x, FLOOR_Y + 0.025, 0);
    stand.add(foot);
  };
  cradle(-1.55, 1.44);
  cradle(1.0, 0.73);
  for (const z of [-0.85, 0.85]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.06, 0.08), standMat);
    beam.position.set(-0.28, FLOOR_Y + 0.03, z);
    stand.add(beam);
  }
  stand.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  scene.add(stand);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: 0.35 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = FLOOR_Y;
  floor.receiveShadow = true;
  scene.add(floor);
  const grid = new THREE.GridHelper(14, 28, 0x3b4a5e, 0x253141);
  grid.position.y = FLOOR_Y + 0.001;
  (grid.material as THREE.Material).transparent = true;
  (grid.material as THREE.Material).opacity = 0.35;
  scene.add(grid);

  // ---------- sensor labels (HTML, positioned from 3D each frame) ----------
  const overlay = document.createElement("div");
  overlay.style.cssText = "position:absolute;inset:0;pointer-events:none;overflow:hidden";
  host.appendChild(overlay);
  const labels = ANCHORS.map((a) => {
    const len = a.lane === 1 ? 20 : 52; // leader line length
    const el = document.createElement("div");
    el.style.cssText = "position:absolute;left:0;top:0;will-change:transform";
    el.innerHTML =
      `<span data-dot style="position:absolute;left:-4px;top:-4px;width:8px;height:8px;border-radius:9999px;` +
      `box-shadow:0 0 0 2px rgba(5,8,14,.85)"></span>` +
      `<span data-line style="position:absolute;left:-0.5px;width:1px;height:${len}px;${a.side < 0 ? `top:${-len - 4}px` : "top:4px"}"></span>` +
      `<span data-tag title="${opts.describe(a.id)}" style="pointer-events:auto;position:absolute;left:0;` +
      `${a.side < 0 ? `top:${-len - 24}px` : `top:${len + 4}px`};transform:translateX(-50%);white-space:nowrap;` +
      `font:500 11px/1 ui-monospace,SFMono-Regular,Menlo,monospace;padding:4px 7px;border-radius:6px;` +
      `background:rgba(8,12,20,.78);backdrop-filter:blur(6px);border:1px solid rgba(148,163,184,.25);color:#e2e8f0"></span>`;
    overlay.appendChild(el);
    return {
      anchor: a,
      pos: anchorPosition(a),
      el,
      dot: el.querySelector("[data-dot]") as HTMLElement,
      line: el.querySelector("[data-line]") as HTMLElement,
      tag: el.querySelector("[data-tag]") as HTMLElement,
    };
  });

  // ---------- module labels (exploded view) ----------
  // leader lengths per lane; phones get shorter ones so tags stay clear of the stage's header
  const LANE_WIDE = [0, 16, 64, 108];
  const LANE_NARROW = [0, 10, 36, 60];
  // set one label's leader length (the line from the part to its tag)
  const setLeader = (l: { line: HTMLElement; tag: HTMLElement }, len: number, side: number) => {
    l.line.style.height = `${len}px`;
    l.line.style.background = `linear-gradient(${side < 0 ? "0deg" : "180deg"},#7cc4ff,transparent)`;
    if (side < 0) { l.line.style.top = `${-len - 3}px`; l.tag.style.top = ""; l.tag.style.bottom = `${len + 3}px`; }
    else { l.line.style.top = "3px"; l.tag.style.bottom = ""; l.tag.style.top = `${len + 3}px`; }
  };
  const modLabels = MODULES.map((m) => {
    const len = LANE_WIDE[m.lane];
    const el = document.createElement("div");
    el.style.cssText = "position:absolute;left:0;top:0;will-change:transform;opacity:0;transition:opacity .25s";
    el.innerHTML =
      `<span style="position:absolute;left:-3px;top:-3px;width:6px;height:6px;border-radius:9999px;background:#7cc4ff;` +
      `box-shadow:0 0 0 2px rgba(5,8,14,.85)"></span>` +
      `<span style="position:absolute;left:-0.5px;width:1px;height:${len}px;${m.side < 0 ? `top:${-len - 3}px` : "top:3px"};` +
      `background:linear-gradient(${m.side < 0 ? "0deg" : "180deg"},#7cc4ff,transparent)"></span>` +
      `<span data-tag style="position:absolute;left:0;${m.side < 0 ? "bottom:" + (len + 3) + "px" : "top:" + (len + 3) + "px"};` +
      `transform:translateX(-50%);white-space:nowrap;text-align:center;padding:5px 8px;border-radius:8px;` +
      `background:rgba(8,14,26,.82);backdrop-filter:blur(6px);border:1px solid rgba(124,196,255,.45);color:#e6f2ff">` +
      `<b data-short style="display:block;font:600 11.5px/1.15 ui-sans-serif,system-ui,sans-serif"></b>` +
      `<span data-full style="display:block;margin-top:2px;font:400 10px/1.15 ui-sans-serif,system-ui,sans-serif;color:#9fb3c8"></span></span>`;
    overlay.appendChild(el);
    return {
      m,
      el,
      line: el.children[1] as HTMLElement,
      tag: el.querySelector("[data-tag]") as HTMLElement,
      short: el.querySelector("[data-short]") as HTMLElement,
      full: el.querySelector("[data-full]") as HTMLElement,
      pos: new THREE.Vector3(m.x, -m.side * m.r, 0),
    };
  });

  // ---------- controls ----------
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(target);
  controls.enableZoom = false; // never capture the page's scroll wheel
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.rotateSpeed = 0.6;
  controls.minPolarAngle = 0.45;
  controls.maxPolarAngle = 1.62;
  controls.addEventListener("start", () => {
    interacting = true;
    swayOn = false;
    opts.onInteract?.();
  });
  controls.addEventListener("end", () => {
    interacting = false;
    idleSince = clock.elapsedTime;
  });

  // ---------- camera steering (presets, idle sway, exploded framing) ----------
  const sph = new THREE.Spherical();
  const offset = new THREE.Vector3();
  const base = new THREE.Spherical().setFromVector3(baseCam.clone().sub(target));
  const PRESET: Record<ViewPreset, number> = { front: -0.8, side: base.theta, back: 1.0 };
  const SWAY = 0.6; // radians either side of the chosen view
  let fit = 1;
  let interacting = false;
  let idleSince = 0;
  let swayOn = opts.motion;
  let swayBase = base.theta;
  let swayPhi = base.phi;
  let swayPhase = 0;
  let explodeGoal = 0;
  let explodeNow = 0;
  let spinGoal = 1;
  let spinNow = 1;
  const goalRadius = () => base.radius * fit * (1 + 0.62 * explodeNow);
  camera.position.copy(target).add(offset.setFromSpherical(base));
  const ease = (dt: number, rate: number) => 1 - Math.exp(-dt * rate);
  const angle = (a: number, b: number) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

  const applyExplode = () => {
    for (const p of parts) p.g.position.x = DX[p.id] * explodeNow;
    // the exploded engine is centred further aft; move the orbit point with it
    target.x = -0.25 + 0.35 * explodeNow;
    controls.target.copy(target);
    const fade = explodeNow;
    for (const m of shells) {
      const mat = m.material as THREE.MeshStandardMaterial;
      const transparent = fade > 0.001;
      if (mat.transparent !== transparent) { mat.transparent = transparent; mat.needsUpdate = true; }
      mat.opacity = 1 - 0.9 * fade;
      mat.depthWrite = fade < 0.5;
      m.castShadow = fade < 0.5;
    }
  };

  const steer = (dt: number) => {
    sph.setFromVector3(offset.copy(camera.position).sub(target));
    sph.radius += (goalRadius() - sph.radius) * ease(dt, 5);
    if (!interacting) {
      if (!swayOn && opts.motion && clock.elapsedTime - idleSince > 6) {
        swayOn = true;
        swayBase = sph.theta;
        swayPhi = sph.phi;
        swayPhase = 0;
      }
      if (swayOn) {
        swayPhase += dt * 0.2;
        const k = ease(dt, 2.2);
        // the swing builds up slowly, so a chosen view holds for a few seconds; smaller when exploded
        const amp = SWAY * (1 - 0.6 * explodeNow) * Math.min(1, Math.max(0, swayPhase - 1.2) / 2);
        sph.theta += angle(swayBase + amp * Math.sin(swayPhase - 1.2), sph.theta) * k;
        // exploded: look from a little higher so the labels above and below the parts fit
        sph.phi += (swayPhi - 0.2 * explodeNow - sph.phi) * k;
      }
    }
    camera.position.copy(target).add(offset.setFromSpherical(sph));
    camera.lookAt(target);
  };

  let width = 1;
  let height = 1;
  const resize = () => {
    width = Math.max(1, host.clientWidth);
    height = Math.max(1, host.clientHeight);
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = `${width}px`;
    renderer.domElement.style.height = `${height}px`;
    camera.aspect = width / height;
    // keep the whole engine in frame on narrow screens
    fit = Math.max(1, 1.85 / camera.aspect);
    sph.setFromVector3(offset.copy(camera.position).sub(target));
    sph.radius = goalRadius();
    camera.position.copy(target).add(offset.setFromSpherical(sph));
    camera.updateProjectionMatrix();
    controls.update();
    requestRender();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  // ---------- state & loop ----------
  let state: TwinState = { drift: {}, heat: 0, critical: false };
  let active = false;
  let raf = 0;
  let renderQueued = false;
  const clock = new THREE.Clock();
  const v = new THREE.Vector3();
  const heatCold = new THREE.Color(0xff4a12);
  const heatHot = new THREE.Color(0xff2a00);

  // On narrow screens only the sensors that drift most are labelled, so labels stay readable
  let shown = new Set(ANCHORS.map((a) => a.id));
  const pickShown = () => {
    if (width >= 560) { shown = new Set(ANCHORS.map((a) => a.id)); return; }
    const ranked = [...ANCHORS].sort((a, b) => Math.abs(state.drift[b.id] ?? 0) - Math.abs(state.drift[a.id] ?? 0));
    shown = new Set(ranked.slice(0, 4).map((a) => a.id));
  };

  const placeLabels = () => {
    const candidates: typeof labels = [];
    for (const l of labels) {
      v.copy(l.pos).applyMatrix4(engine.matrixWorld).project(camera);
      const x = (v.x * 0.5 + 0.5) * width;
      const y = (-v.y * 0.5 + 0.5) * height;
      l.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      // keep the tag inside the stage near its edges
      const shift = x < 70 ? -8 : x > width - 70 ? -92 : -50;
      l.tag.style.transform = `translateX(${shift}%)`;
      if (v.z < 1 && shown.has(l.anchor.id) && explodeNow < 0.2) candidates.push(l);
      else l.el.style.opacity = "0";
    }
    // Where tags would overlap (late in life, or after the user turns the engine), the sensor
    // that drifts most keeps its label and the other one is hidden.
    candidates.sort((a, b) => Math.abs(state.drift[b.anchor.id] ?? 0) - Math.abs(state.drift[a.anchor.id] ?? 0));
    const taken: DOMRect[] = [];
    const pad = 3;
    for (const l of candidates) {
      const r = l.tag.getBoundingClientRect();
      const hit = taken.some((t) => r.left < t.right + pad && r.right > t.left - pad && r.top < t.bottom + pad && r.bottom > t.top - pad);
      l.el.style.opacity = hit ? "0" : "1";
      if (!hit) taken.push(r);
    }
    const showMods = explodeNow > 0.6;
    const narrow = width < 560;
    const box = overlay.getBoundingClientRect();
    for (const l of modLabels) {
      v.set(l.pos.x + l.m.dx * explodeNow, l.pos.y, 0).applyMatrix4(engine.matrixWorld).project(camera);
      const x = (v.x * 0.5 + 0.5) * width;
      const y = (-v.y * 0.5 + 0.5) * height;
      l.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      const shift = x < 80 ? -10 : x > width - 80 ? -90 : -50;
      l.tag.style.transform = `translateX(${shift}%)`;
      l.full.style.display = narrow || !l.full.textContent ? "none" : "block";
      if (!showMods || v.z >= 1) { l.el.style.opacity = "0"; continue; }
      // try the lane's leader first, then longer ones, until the tag is clear of the others and
      // inside the stage (above the legend); only if nothing fits is the label hidden
      const w = l.tag.offsetWidth;
      const h = l.tag.offsetHeight;
      // slide the tag sideways to stay inside the stage and clear of the button rail
      const left = Math.max(box.left + 4, Math.min(box.left + x + (shift / 100) * w, box.right - 52 - w));
      l.tag.style.transform = `translateX(${(left - box.left - x).toFixed(1)}px)`;
      const base = (narrow ? LANE_NARROW : LANE_WIDE)[l.m.lane];
      let placed: DOMRect | null = null;
      // preferred side first; the other side of the part if nothing fits there
      for (let k = 0; k < 12 && !placed; k++) {
        const side = k < 6 ? l.m.side : -l.m.side;
        const len = base + (k % 6) * (narrow ? 16 : 24);
        const top = side < 0 ? box.top + y - len - 3 - h : box.top + y + len + 3;
        const r = new DOMRect(left, top, w, h);
        if (r.top < box.top + 4 || r.bottom > box.bottom - 30) continue;
        if (r.top < box.top + 70 && r.left < box.left + (narrow ? 200 : 240)) continue; // the cycle readout
        if (taken.some((t) => r.left < t.right + 3 && r.right > t.left - 3 && r.top < t.bottom + 3 && r.bottom > t.top - 3)) continue;
        setLeader(l, len, side);
        placed = r;
      }
      l.el.style.opacity = placed ? "1" : "0";
      if (placed) taken.push(placed);
    }
  };

  const applyState = () => {
    pickShown();
    for (const l of labels) {
      const sigma = state.drift[l.anchor.id] ?? 0;
      const s = status(sigma);
      const c = STATUS_COLOR[s];
      l.dot.style.background = c;
      l.line.style.background = `linear-gradient(${l.anchor.side < 0 ? "0deg" : "180deg"}, ${c}, transparent)`;
      l.tag.style.borderColor = s === "ok" ? "rgba(148,163,184,.25)" : c;
      l.tag.style.color = s === "ok" ? "#e2e8f0" : c;
      l.tag.textContent = `${l.anchor.id} ${sigma >= 0 ? "+" : "−"}${Math.abs(sigma).toFixed(1)}σ${s === "alert" ? " ▲" : ""}`;
    }
    turbine.emissive.copy(heatCold).lerp(heatHot, state.heat);
    turbine.emissiveIntensity = 0.04 + state.heat * state.heat * 1.4;
    flameLight.intensity = 2.0 + state.heat * 1.5;
  };

  const frame = () => {
    raf = 0;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    if (opts.motion) {
      spinNow += (spinGoal - spinNow) * ease(dt, 1.6);
      low.rotation.x += dt * 4.2 * spinNow;
      high.rotation.x += dt * 7.5 * spinNow;
      if (Math.abs(explodeGoal - explodeNow) > 0.0005) {
        explodeNow += (explodeGoal - explodeNow) * ease(dt, 3.2);
        applyExplode();
      }
      flame.emissiveIntensity = 1.5 + Math.sin(t * 23) * 0.12 + Math.sin(t * 37) * 0.08;
      engine.position.y = state.critical ? Math.sin(t * 55) * 0.0035 : 0;
    }
    controls.update();
    steer(opts.motion ? dt : 1);
    renderer.render(scene, camera);
    placeLabels();
    if (active && opts.motion) raf = requestAnimationFrame(frame);
  };

  function requestRender() {
    if (raf || renderQueued) return;
    renderQueued = true;
    requestAnimationFrame(() => { renderQueued = false; if (!raf) frame(); });
  }

  controls.addEventListener("change", () => { if (!opts.motion || !active) requestRender(); });

  return {
    update(s) {
      state = s;
      applyState();
      if (!opts.motion || !active) requestRender();
    },
    setSpin(mult) {
      spinGoal = mult;
      if (!opts.motion) spinNow = mult;
    },
    setExploded(on) {
      explodeGoal = on ? 1 : 0;
      if (opts.motion && !interacting) {
        // ease into the exploded framing from wherever the user left the camera
        sph.setFromVector3(offset.copy(camera.position).sub(target));
        swayBase = sph.theta;
        swayPhi = base.phi;
        swayPhase = 0;
        swayOn = true;
      }
      if (!opts.motion) { explodeNow = explodeGoal; applyExplode(); requestRender(); }
    },
    view(preset) {
      const theta = PRESET[preset];
      interacting = false;
      swayBase = theta;
      swayPhi = base.phi;
      if (opts.motion) {
        swayOn = true;
        swayPhase = 0;
      } else {
        sph.set(goalRadius(), base.phi, theta);
        camera.position.copy(target).add(offset.setFromSpherical(sph));
        requestRender();
      }
    },
    reset() {
      this.setSpin(1);
      this.setExploded(false);
      this.view("side");
    },
    setModuleNames(names) {
      for (const l of modLabels) {
        const n = names[l.m.id];
        l.short.textContent = n.short;
        l.full.textContent = n.full === n.short ? "" : n.full;
      }
      requestRender();
    },
    setActive(on) {
      active = on;
      if (on && opts.motion && !raf) { clock.getDelta(); raf = requestAnimationFrame(frame); }
      if (!on && raf) { cancelAnimationFrame(raf); raf = 0; }
      if (on && !opts.motion) requestRender();
    },
    dispose() {
      active = false;
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => x.dispose());
      });
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      overlay.remove();
    },
  };
}
