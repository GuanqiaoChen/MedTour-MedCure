import * as THREE from 'three';

/*
  The pagoda, cut into 20 irregular cuboid pieces (tools/blender/pagoda_chunks.py).
  At rest the pieces fit together into the full tower. On scroll they spread out in
  every direction, then some flip by 90° and others slide past each other in
  alternating directions, and finally everything reassembles.

  state.explode runs 0 → 1 (apart) → 2 (back together); values in between are the
  transitions. The mesh is an open soup of outward-facing surfaces, so the shader
  paints back faces in a flat section colour: every cut reads as a solid face.
*/

const VERT = /* glsl */ `
  attribute float aKind;
  varying vec3 vNormal;
  varying vec3 vObjN;
  varying float vKind;
  varying vec3 vView;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vObjN = normal;
    vKind = aKind;
    vView = -mv.xyz;
    gl_Position = projectionMatrix * mv;
  }
`;

const FRAG = /* glsl */ `
  precision highp float;
  uniform vec3 uLight;
  uniform vec3 uCap;
  uniform vec3 uRoof;
  uniform vec3 uGold;
  uniform vec3 uWood;
  uniform vec3 uPlaster;
  varying vec3 vNormal;
  varying vec3 vObjN;
  varying float vKind;
  varying vec3 vView;

  void main() {
    if (!gl_FrontFacing) {
      // inside of the shell = the cut face of a piece
      gl_FragColor = vec4(uCap, 1.0);
      return;
    }
    vec3 n = normalize(vNormal);
    vec3 L = normalize(uLight);
    float diff = max(dot(n, L), 0.0);
    float hemi = n.y * 0.5 + 0.5;
    float rim = pow(1.0 - max(dot(n, normalize(vView)), 0.0), 3.0);
    vec3 base;
    float gloss = 0.0;
    if (vKind < 0.5) {
      base = uWood;                       // columns, frames, brackets, railings
      gloss = 0.18;
    } else if (vKind < 1.5) {
      float up = vObjN.y;
      if (up > 0.3) base = uRoof * (0.9 + 0.25 * up); // tiles
      else if (up < -0.3) base = uWood * 0.7; // rafters and eave undersides
      else base = uPlaster * 0.94;        // fascia boards and beam bands
    } else if (vKind < 2.5) {
      base = uGold;                       // spire
      gloss = 0.5;
    } else {
      base = uPlaster;                    // recessed wall panels
    }
    vec3 amb = mix(vec3(0.55, 0.53, 0.52), vec3(1.0), hemi);
    vec3 col = base * (amb * 0.7 + diff * 0.5) + vec3(rim * gloss * 0.35);
    gl_FragColor = vec4(col, 1.0);
  }
`;

export type ScreenRect = { x0: number; y0: number; x1: number; y1: number };
// onFrame receives the tower's on-screen bounds (CSS px, relative to the canvas) every frame
export type PagodaOptions = { lite?: boolean; onReady?: () => void; onFrame?: (rect: ScreenRect) => void };

type Piece = {
  mesh: THREE.Mesh;
  home: THREE.Vector3;
  dir: THREE.Vector3;
  dist: number;
  flip: boolean;
  axis: THREE.Vector3;
  angle: number;
  slide: THREE.Vector3;
  s1: number; a1: number; s2: number; a2: number;
  phase: number;
};

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutBack = (t: number) => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

export async function createPagoda(canvas: HTMLCanvasElement, opts: PagodaOptions = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.lite ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 200);
  const pivot = new THREE.Group();
  scene.add(pivot);
  const tilt = new THREE.Group();
  pivot.add(tilt);

  // ------------------------------------------------------------ data
  const buf = await fetch('/media/3d/pagoda_chunks.bin').then((r) => r.arrayBuffer());

  const dv = new DataView(buf);
  const hlen = dv.getUint32(0, true);
  const header = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hlen)));
  const H: number = header.height;
  const qs: number = header.posScale;
  type C = { pivot: number[]; size: number[]; v: number; i: number };
  const metas: C[] = header.chunks;
  const pad4 = (n: number) => (n + 3) & ~3;
  let off = 4 + hlen;
  const posA = metas.map((c) => { const a = new Int16Array(buf, off, c.v * 3); off += pad4(c.v * 6); return a; });
  const nrmA = metas.map((c) => { const a = new Int8Array(buf, off, c.v * 4); off += c.v * 4; return a; });
  const idxA = metas.map((c) => { const a = new Uint16Array(buf, off, c.i); off += pad4(c.i * 2); return a; });

  const c3 = (hex: string) => new THREE.Color(hex);
  const material = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    side: THREE.DoubleSide,
    uniforms: {
      uLight: { value: new THREE.Vector3(0.55, 0.75, 0.62) },
      uCap: { value: c3('#2e2926') },
      uRoof: { value: c3('#3a3532') },
      uGold: { value: c3('#c9a052') },
      uWood: { value: c3('#b8341c') },
      uPlaster: { value: c3('#f1ebe1') },
    },
  });

  let seed = 20261206;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const AX = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)];
  const pieces: Piece[] = [];
  const geos: THREE.BufferGeometry[] = [];
  // layer index by height, used to alternate slide directions ("interleaved" shifts)
  const byHeight = metas.map((c, i) => [c.pivot[1], i] as const).sort((a, b) => a[0] - b[0]);
  const layerOf = new Map(byHeight.map(([, i], k) => [i, k] as const));

  metas.forEach((c, i) => {
    const n = c.v;
    const pos = new Float32Array(n * 3);
    const nor = new Float32Array(n * 3);
    const kind = new Float32Array(n);
    const P = posA[i], N = nrmA[i];
    for (let k = 0; k < n; k++) {
      pos[k * 3] = P[k * 3] * qs; pos[k * 3 + 1] = P[k * 3 + 1] * qs; pos[k * 3 + 2] = P[k * 3 + 2] * qs;
      nor[k * 3] = N[k * 4] / 127; nor[k * 3 + 1] = N[k * 4 + 1] / 127; nor[k * 3 + 2] = N[k * 4 + 2] / 127;
      kind[k] = N[k * 4 + 3];
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('aKind', new THREE.BufferAttribute(kind, 1));
    g.setIndex(new THREE.BufferAttribute(idxA[i], 1));
    g.computeBoundingSphere();
    geos.push(g);
    const mesh = new THREE.Mesh(g, material);
    const home = new THREE.Vector3(c.pivot[0], c.pivot[1], c.pivot[2]);
    mesh.position.copy(home);
    tilt.add(mesh);

    // spread: away from the tower's axis and its mid-height, with some jitter
    const radial = new THREE.Vector3(home.x, 0, home.z);
    if (radial.length() < 0.35) { const a = rnd() * Math.PI * 2; radial.set(Math.cos(a), 0, Math.sin(a)); }
    radial.normalize();
    // mostly outwards from the axis; the vertical separation is added in pose()
    const dir = new THREE.Vector3(radial.x, (rnd() - 0.5) * 0.35, radial.z)
      .add(new THREE.Vector3(rnd() - 0.5, 0, rnd() - 0.5).multiplyScalar(0.5))
      .normalize();
    const dist = 0.75 + rnd() * 0.6;

    const flip = rnd() < 0.55;
    // wide pieces (whole roof sections) turn about the vertical axis so they stay
    // readable; the smaller pieces tumble about a random axis
    const wide = Math.max(c.size[0], c.size[2]) > 3.2;
    const axis = wide ? AX[1] : AX[Math.floor(rnd() * 3)];
    const angle = (Math.PI / 2) * (rnd() < 0.5 ? -1 : 1) * (rnd() < 0.15 ? 2 : 1);
    // slide along a horizontal axis across the spread direction (or vertically),
    // alternating sign layer by layer so neighbouring pieces shift past each other
    const across = Math.abs(dir.x) > Math.abs(dir.z) ? AX[2] : AX[0];
    const slideAxis = rnd() < 0.25 ? AX[1] : across;
    const sign = (layerOf.get(i)! % 2 === 0 ? 1 : -1);
    const slide = slideAxis.clone().multiplyScalar(sign * (0.55 + rnd() * 0.6));

    pieces.push({
      mesh, home, dir, dist, flip, axis, angle, slide,
      s1: rnd() * 0.18, a1: rnd() * 0.18, s2: rnd() * 0.08, a2: rnd() * 0.18,
      phase: rnd() * Math.PI * 2,
    });
  });

  // centre the tower on its own axis in the pivot
  tilt.position.set(0, -H * 0.5, 0);

  // ------------------------------------------------------------ pose
  const q = new THREE.Quaternion();
  const tmp = new THREE.Vector3();
  const pose = (e: number, time: number) => {
    const out = e <= 1;
    const r = e - 1;
    // pull the camera back a little while the tower is apart, so it stays in frame
    const g = out ? easeInOut(clamp01(e / 0.7)) : 1 - easeInOut(clamp01((r - 0.3) / 0.7));
    pivot.scale.setScalar(1 - 0.13 * g);
    for (const p of pieces) {
      let spread: number, act: number;
      if (out) {
        spread = easeInOut(clamp01((e - p.s1) / 0.5));
        const a = clamp01((e - 0.5 - p.a1) / 0.32);
        act = p.flip ? (a > 0 ? easeOutBack(a) : 0) : easeInOut(a);
      } else {
        const a = clamp01((r - p.a2) / 0.32);
        act = p.flip ? 1 - (a > 0 ? easeOutBack(a) : 0) : 1 - easeInOut(a);
        spread = 1 - easeInOut(clamp01((r - 0.42 - p.s2) / 0.5));
      }
      const floatK = Math.pow(spread, 4);
      tmp.copy(p.home).addScaledVector(p.dir, p.dist * spread);
      tmp.y += (p.home.y - H * 0.5) * 0.24 * spread; // exploded-drawing vertical separation
      tmp.y += Math.sin(time * 0.9 + p.phase) * 0.07 * floatK;
      if (!p.flip) tmp.addScaledVector(p.slide, act);
      p.mesh.position.copy(tmp);
      if (p.flip) p.mesh.quaternion.copy(q.setFromAxisAngle(p.axis, p.angle * act));
      else p.mesh.quaternion.identity();
    }
  };

  // ------------------------------------------------------------ sizing & loop
  let w = 0, h = 0;
  const resize = () => {
    const rc = canvas.getBoundingClientRect();
    w = Math.max(1, rc.width); h = Math.max(1, rc.height);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // fit the tower height to ~68% of the viewport height; on narrow portrait
    // screens keep it to the band between the headline and the step panel
    const portrait = w / h < 0.8;
    const fitH = H / (portrait ? 0.4 : 0.68);
    const dist = fitH / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    camera.position.set(0, 1.2, dist);
    camera.lookAt(0, 0.2, 0);
    if (portrait) camera.setViewOffset(w, h, 0, h * 0.06, w, h);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  // screen-space bounds of the whole tower (projected world AABB of all pieces)
  const box = new THREE.Box3();
  const corner = new THREE.Vector3();
  const rect: ScreenRect = { x0: 0, y0: 0, x1: 0, y1: 0 };
  const measure = () => {
    box.setFromObject(pivot);
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (let i = 0; i < 8; i++) {
      corner.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(camera);
      const sx = ((corner.x + 1) / 2) * w;
      const sy = ((1 - corner.y) / 2) * h;
      if (sx < x0) x0 = sx; if (sx > x1) x1 = sx;
      if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
    }
    rect.x0 = x0; rect.y0 = y0; rect.x1 = x1; rect.y1 = y1;
    return rect;
  };

  const state = { explode: 0, rotation: 0, mx: 0, my: 0 };
  let tx = 0, ty = 0;
  let running = false;
  let raf = 0;
  let time = 0;
  const timer = new THREE.Timer();
  const frame = () => {
    raf = requestAnimationFrame(frame);
    timer.update();
    const dt = Math.min(0.05, timer.getDelta());
    time += dt;
    pose(state.explode, time);
    tx += (state.mx - tx) * 0.05;
    ty += (state.my - ty) * 0.05;
    pivot.rotation.y = state.rotation + time * 0.06 + tx * 0.25;
    pivot.rotation.x = ty * 0.08;
    renderer.render(scene, camera);
    if (opts.onFrame) opts.onFrame(measure());
  };
  const start = () => { if (!running) { running = true; timer.update(); frame(); } };
  const stop = () => { running = false; cancelAnimationFrame(raf); };

  pose(0, 0);
  opts.onReady?.();
  return {
    state,
    start,
    stop,
    count: pieces.length,
    setPointer(x: number, y: number) { state.mx = x; state.my = y; },
    destroy() { stop(); ro.disconnect(); renderer.dispose(); geos.forEach((g) => g.dispose()); material.dispose(); },
  };
}
