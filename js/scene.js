// Night-city 3D world. Scroll position (a float "shot" index) drives a drone
// camera through hand-placed keyframes; CCTV cameras install themselves and
// throw coverage beams as the story reaches each building.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const BLOCK = 24, HALF_ROAD = 3, CITY = 8; // blocks from centre in each direction
const C = {
  sky: '#050816', fog: '#0a1130', base: '#0f1a3d', warm: '#ffb04a', cool: '#9cc8ff',
  beam: '#3d8bff', beamHot: '#6fd3ff', amber: '#ffb547', red: '#ff3b3b',
};

// Each shot = where the drone is, what it looks at, and how far the picture is
// nudged sideways so the subject sits beside the text panel (ox: −left … +right).
const SHOTS = [
  { p: [72, 58, 88], t: [0, 4, 0], ox: -0.13 },     // 0 hero
  { p: [46, 30, 60], t: [2, 6, 4], ox: 0.13 },      // 1 about
  { p: [24.5, 10, 44], t: [12, 4, 16], ox: -0.15 },  // 2 services → shop
  { p: [-1, 8.5, 20.5], t: [3.8, 5.4, 3.8], ox: 0.13 }, // 3 camera types → demo pole
  { p: [-2, 11, 40], t: [-12, 4, 14], ox: -0.13 },  // 4 home
  { p: [-2, 12, 44], t: [12, 3.5, 16], ox: 0.13 },  // 5 shop
  { p: [-36, 24, 4], t: [-12, 16, -12], ox: -0.12 },// 6 office
  { p: [38, 20, 6], t: [13, 3, -12], ox: 0.13 },    // 7 factory
  { p: [15, 3.4, 24.6], t: [12, 2.6, 19], ox: -0.12 },  // 8 accessories → shop window
  { p: [0, 128, 40], t: [0, 0, -12], ox: 0 },        // 9 numbers → whole city
  { p: [-1.5, 40, 112], t: [0, 0, 18], ox: 0 },     // 10 planner → high over the avenue
  { p: [-1.5, 3.4, 60], t: [0, 2.4, 0], ox: 0.13 },  // 11 process → down the avenue
  { p: [-1.5, 16, 30], t: [-12, 5, 10], ox: 0 },     // 12 reviews
  { p: [2, 82, 104], t: [2, 6, 4], ox: -0.12 },    // 13 contact → rise to the sky
];

function rng(seed) { // mulberry32 — same city every visit
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const easeBack = (x) => { const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };

export function createScene(canvas, { mobile = false, reducedMotion = false } = {}) {
  const R = rng(20261203);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile ? 1.4 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(C.sky);
  scene.fog = new THREE.Fog(C.fog, 60, mobile ? 230 : 300);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 900);
  const clock = new THREE.Clock();
  const uTime = { value: 0 };

  // ── Lights (kept few: most glow is emissive + bloom) ──
  scene.add(new THREE.HemisphereLight('#4a66b8', '#0a0c18', 0.9));
  const moon = new THREE.DirectionalLight('#9db7ff', 0.9);
  moon.position.set(-60, 90, 40); scene.add(moon);
  const shopLight = new THREE.PointLight('#ffd9a0', 30, 18, 1.6); shopLight.position.set(12, 3, 22); scene.add(shopLight);
  const porch = new THREE.PointLight('#ffc070', 14, 10, 1.6); porch.position.set(-12, 3.2, 18.5); scene.add(porch);
  const yard = new THREE.PointLight('#bcd2ff', 10, 22, 1.4); yard.position.set(13, 9, -4); scene.add(yard);

  // ── Ground: roads, lane marks, lamp pools, blueprint grid — all procedural ──
  const groundMat = new THREE.ShaderMaterial({
    fog: true,
    uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uTime: { value: 0 } }]),
    vertexShader: `
      #include <common>
      #include <fog_pars_vertex>
      varying vec3 vW;
      void main(){ vec4 wp = modelMatrix * vec4(position,1.); vW = wp.xyz;
        vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `
      #include <common>
      #include <fog_pars_fragment>
      varying vec3 vW;
      float pool(vec2 p, vec2 l){ vec2 d = p - l; return exp(-dot(d,d) / 9.0); }
      void main(){
        vec2 p = vW.xz;
        float dx = abs(p.x - ${BLOCK}.0 * floor(p.x / ${BLOCK}.0 + .5));
        float dz = abs(p.y - ${BLOCK}.0 * floor(p.y / ${BLOCK}.0 + .5));
        float roadX = step(dx, ${HALF_ROAD}.0), roadZ = step(dz, ${HALF_ROAD}.0);
        float road = max(roadX, roadZ);
        vec3 lot = vec3(.030,.042,.090);
        vec3 col = mix(lot, vec3(.016,.020,.040), road);
        float kerb = (1. - road) * (step(min(dx,dz), ${HALF_ROAD}.0 + 1.1));
        col = mix(col, vec3(.055,.07,.13), kerb);
        // blueprint grid on the lots
        vec2 g = abs(fract(p / 2.) - .5);
        float grid = (1. - road) * (1. - smoothstep(.0, .035, min(g.x, g.y)));
        col += vec3(.04,.08,.2) * grid * .55;
        // dashed centre lines (not inside crossings)
        float dashZ = roadZ * (1. - roadX) * step(dz, .09) * step(.5, fract(p.x / 3.));
        float dashX = roadX * (1. - roadZ) * step(dx, .09) * step(.5, fract(p.y / 3.));
        col += vec3(.55,.42,.16) * (dashZ + dashX) * .55;
        // zebra crossings
        float zx = roadZ * (1. - roadX) * step(dx, ${HALF_ROAD}.0 + 2.2) * step(.5, fract(p.y * 1.4));
        float zz = roadX * (1. - roadZ) * step(dz, ${HALF_ROAD}.0 + 2.2) * step(.5, fract(p.x * 1.4));
        col += vec3(.18,.2,.26) * max(zx, zz) * .55;
        // street-lamp pools (must mirror lamp placement in JS)
        float m1 = floor((p.x - 6.) / 12. + .5); float s1 = mod(m1, 2.) < .5 ? 1. : -1.;
        vec2 l1 = vec2(12. * m1 + 6., ${BLOCK}.0 * floor(p.y / ${BLOCK}.0 + .5) + 3.6 * s1);
        float m2 = floor((p.y - 6.) / 12. + .5); float s2 = mod(m2, 2.) < .5 ? 1. : -1.;
        vec2 l2 = vec2(${BLOCK}.0 * floor(p.x / ${BLOCK}.0 + .5) + 3.6 * s2, 12. * m2 + 6.);
        float lim = step(max(abs(l1.x), abs(l1.y)), 86.);
        float lim2 = step(max(abs(l2.x), abs(l2.y)), 86.);
        col += vec3(1.,.62,.25) * (pool(p, l1) * lim + pool(p, l2) * lim2) * .32;
        gl_FragColor = vec4(col, 1.);
        #include <fog_fragment>
      }`,
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), groundMat);
  ground.rotation.x = -Math.PI / 2; scene.add(ground);

  // ── Building facade shader (window grid by world position; works instanced or not) ──
  function facadeMat(opts = {}) {
    return new THREE.ShaderMaterial({
      fog: true,
      uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {
        uTime: { value: 0 }, uBase: { value: new THREE.Color(opts.base || C.base) },
        uWarm: { value: new THREE.Color(opts.warm || C.warm) }, uCool: { value: new THREE.Color(C.cool) },
        uDensity: { value: opts.density ?? 0.26 }, uCoolShare: { value: opts.coolShare ?? 0.18 },
        uFloor: { value: opts.floor ?? 2.3 }, uCol: { value: opts.col ?? 1.7 },
      }]),
      vertexShader: `
        #include <common>
        #include <fog_pars_vertex>
        varying vec3 vW; varying vec3 vN; varying float vSeed;
        void main(){
          mat4 m = modelMatrix;
          #ifdef USE_INSTANCING
            m = modelMatrix * instanceMatrix;
          #endif
          vec4 wp = m * vec4(position, 1.); vW = wp.xyz;
          vN = normalize(mat3(m) * normal);
          vec3 o = (m * vec4(0.,0.,0.,1.)).xyz;
          vSeed = fract(sin(dot(o.xz, vec2(12.9898, 78.233))) * 43758.5453);
          vec4 mvPosition = viewMatrix * wp; gl_Position = projectionMatrix * mvPosition;
          #include <fog_vertex>
        }`,
      fragmentShader: `
        #include <common>
        #include <fog_pars_fragment>
        uniform float uTime, uDensity, uCoolShare, uFloor, uCol; uniform vec3 uBase, uWarm, uCool;
        varying vec3 vW; varying vec3 vN; varying float vSeed;
        float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        void main(){
          vec3 n = normalize(vN); vec3 col;
          if (n.y > .5) { col = uBase * .5; }
          else {
            float side = abs(n.x) > .5 ? 1. : 0.;
            float u = side > .5 ? vW.z : vW.x;
            vec2 q = vec2(u / uCol, (vW.y - .6) / uFloor);
            vec2 cell = floor(q), f = fract(q);
            float win = step(.2, f.x) * step(f.x, .8) * step(.26, f.y) * step(f.y, .8) * step(1.4, vW.y);
            float h = h21(cell + vSeed * 91.7 + side * 13.1 + sign(n.x + n.z) * 7.);
            float lit = step(1. - uDensity, h);
            float flick = .88 + .12 * sin(uTime * (.6 + h * 2.) + h * 40.);
            vec3 wc = mix(uWarm, uCool, step(1. - uCoolShare, fract(h * 7.31)));
            float shade = .7 + .3 * max(0., dot(n, normalize(vec3(-.4, .3, .6))));
            col = uBase * shade + vec3(.03,.05,.13) * exp(-vW.y * .3);
            col = mix(col, uBase * .32, win);
            col += win * lit * wc * (.32 + .5 * h) * flick;
          }
          gl_FragColor = vec4(col, 1.);
          #include <fog_fragment>
        }`,
    });
  }
  const mats = [];
  const bgFacade = facadeMat(); mats.push(bgFacade);

  // ── Background city (one instanced draw call) ──
  const boxGeo = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);
  const heroBlocks = new Set(['-1,0', '0,0', '-1,-1', '0,-1']);
  const bldg = []; // {x,z,w,d,h}
  for (let bx = -CITY; bx < CITY; bx++) for (let bz = -CITY; bz < CITY; bz++) {
    if (heroBlocks.has(`${bx},${bz}`)) continue;
    const cx = bx * BLOCK + BLOCK / 2, cz = bz * BLOCK + BLOCK / 2;
    const r = Math.hypot(cx, cz);
    const inner = BLOCK - 2 * HALF_ROAD - 2; // usable lot
    const layout = R();
    const plots = layout < 0.25 ? [[0, 0, 1, 1]] : layout < 0.6
      ? (R() < 0.5 ? [[-0.25, 0, 0.5, 1], [0.25, 0, 0.5, 1]] : [[0, -0.25, 1, 0.5], [0, 0.25, 1, 0.5]])
      : [[-0.25, -0.25, 0.5, 0.5], [0.25, -0.25, 0.5, 0.5], [-0.25, 0.25, 0.5, 0.5], [0.25, 0.25, 0.5, 0.5]];
    for (const [ox, oz, sw, sd] of plots) {
      if (R() < 0.08) continue; // open lot
      const w = inner * sw - 1 - R() * 1.6, d = inner * sd - 1 - R() * 1.6;
      let h = r < 40 ? 3 + R() * 5 : r < 80 ? 6 + R() * 16 : 9 + R() * 40;
      if (R() < 0.06 && r > 60) h += 25;
      bldg.push({ x: cx + ox * inner, z: cz + oz * inner, w, d, h });
    }
  }
  const city = new THREE.InstancedMesh(boxGeo, bgFacade, bldg.length);
  const m4 = new THREE.Matrix4();
  bldg.forEach((b, i) => city.setMatrixAt(i, m4.compose(new THREE.Vector3(b.x, 0, b.z), new THREE.Quaternion(), new THREE.Vector3(b.w, b.h, b.d))));
  scene.add(city);

  // Aviation lights on the tall ones
  const tall = bldg.filter((b) => b.h > 30);
  const avi = new THREE.InstancedMesh(new THREE.SphereGeometry(0.35, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(C.red).multiplyScalar(3) }), tall.length);
  tall.forEach((b, i) => avi.setMatrixAt(i, m4.makeTranslation(b.x, b.h + 0.4, b.z)));
  scene.add(avi);

  // ── Street lamps (instanced) ──
  const lampPos = [];
  for (let k = -3; k <= 3; k++) for (let m = -7; m <= 6; m++) {
    const s = ((m % 2) + 2) % 2 === 0 ? 1 : -1;
    const a = 12 * m + 6;
    if (Math.abs(a) <= 86) { lampPos.push([a, k * BLOCK + 3.6 * s]); lampPos.push([k * BLOCK + 3.6 * s, a]); }
  }
  const poleM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.09, 4.6, 6).translate(0, 2.3, 0), new THREE.MeshStandardMaterial({ color: '#2a3350', roughness: 0.6 }), lampPos.length);
  const headM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.7, 0.12, 0.3), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffc27a').multiplyScalar(4) }), lampPos.length);
  lampPos.forEach(([x, z], i) => { poleM.setMatrixAt(i, m4.makeTranslation(x, 0, z)); headM.setMatrixAt(i, m4.makeTranslation(x, 4.6, z)); });
  scene.add(poleM, headM);

  // ── Shared materials for hand-built pieces ──
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.75, metalness: 0.1, ...o });
  const glow = (color, k = 3) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) });
  const box = (w, h, d, mat, x, y, z, parent = scene) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); parent.add(m); return m; };

  function canvasTex(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  }

  // ── HOME (front faces +z) ──
  const home = new THREE.Group(); home.position.set(-12, 0, 13); scene.add(home);
  box(9, 6, 8, std('#9a8d78', { roughness: 0.95 }), 0, 3, 0, home);
  const roofShape = new THREE.Shape(); roofShape.moveTo(-5.2, 0); roofShape.lineTo(5.2, 0); roofShape.lineTo(0, 2.8); roofShape.closePath();
  const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(roofShape, { depth: 9, bevelEnabled: false }), std('#4a2622'));
  roof.position.set(0, 6, -4.5); home.add(roof);
  const winWarm = glow('#ffcf8a', 2.2);
  [[-2.6, 1.8], [2.6, 1.8], [-2.6, 4.4], [2.6, 4.4]].forEach(([x, y]) => box(1.6, 1.3, 0.1, winWarm, x, y, 4.02, home));
  box(1.3, 2.3, 0.12, std('#3b2418'), 0, 1.15, 4.03, home);
  box(0.3, 0.2, 0.2, glow('#ffd28a', 5), 0, 2.7, 4.15, home);
  // compound wall + gate
  const wallM = std('#6f6a62', { roughness: 1 });
  box(3.6, 1.3, 0.3, wallM, -2.9, 0.65, 7.4, home); box(3.6, 1.3, 0.3, wallM, 2.9, 0.65, 7.4, home);
  box(0.3, 1.3, 3.4, wallM, -4.7, 0.65, 5.8, home); box(0.3, 1.3, 3.4, wallM, 4.7, 0.65, 5.8, home);
  box(2.2, 1.5, 0.12, std('#1e2535', { metalness: 0.6, roughness: 0.4 }), 0, 0.75, 7.4, home);
  addCar(home, 2.6, 5.6, 0, '#7a1e26', true);

  // ── SHOP — Vandana Security Solutions' own store (front faces +z) ──
  const shop = new THREE.Group(); shop.position.set(12, 0, 15); scene.add(shop);
  box(12, 5, 8, std('#232b45'), 0, 2.5, 0, shop);
  const upper = new THREE.Mesh(boxGeo, facadeMat({ density: 0.5, base: '#1a2347' })); mats.push(upper.material);
  upper.scale.set(12, 4.4, 8); upper.position.set(0, 5, 0); shop.add(upper);
  const storeTex = canvasTex(512, 192, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fff3dc'); gr.addColorStop(1, '#e9b876');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(40,30,30,.55)';
    for (let s = 0; s < 3; s++) { g.fillRect(20, 40 + s * 42, 230, 4); for (let b = 0; b < 9; b++) g.fillRect(26 + b * 25, 18 + s * 42, 18, 20); }
    g.fillStyle = '#0d1636'; g.fillRect(300, 28, 180, 96);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { g.fillStyle = `hsl(${205 + (r * 4 + c) * 3},60%,${28 + ((r + c) % 3) * 8}%)`; g.fillRect(306 + c * 43, 34 + r * 30, 39, 26); }
    g.fillStyle = 'rgba(30,22,20,.75)'; g.fillRect(280, 140, 220, 52);
    g.beginPath(); g.arc(380, 112, 14, 0, Math.PI * 2); g.fill(); g.fillRect(366, 124, 28, 20);
  });
  const store = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 3.3), new THREE.MeshBasicMaterial({ map: storeTex, color: new THREE.Color(1.1, 1.1, 1.1) }));
  store.position.set(0, 1.85, 4.02); shop.add(store);
  for (let i = 0; i < 5; i++) box(0.12, 3.4, 0.12, std('#0b0f1c'), -4.8 + i * 2.4, 1.85, 4.06, shop);
  const signTex = canvasTex(1024, 128, (g, w, h) => {
    g.fillStyle = '#081030'; g.fillRect(0, 0, w, h);
    g.save(); g.translate(26, 8); g.scale(1.75, 1.75);
    g.fillStyle = '#3d8bff'; g.beginPath(); g.moveTo(6, 8); g.lineTo(19, 8); g.lineTo(32, 40); g.lineTo(32, 52); g.closePath(); g.fill();
    g.fillStyle = '#6fd3ff'; g.beginPath(); g.moveTo(58, 8); g.lineTo(45, 8); g.lineTo(32, 40); g.lineTo(32, 52); g.closePath(); g.fill();
    g.fillStyle = '#081030'; g.beginPath(); g.arc(32, 44, 9.4, 0, 7); g.fill();
    g.strokeStyle = '#d6e6ff'; g.lineWidth = 1.5; g.beginPath(); g.arc(32, 44, 7.9, 0, 7); g.stroke();
    g.fillStyle = '#3d8bff'; g.beginPath(); g.arc(32, 44, 5.3, 0, 7); g.fill(); g.restore();
    g.fillStyle = '#eef3ff'; g.font = '700 62px Sora, sans-serif'; g.textBaseline = 'middle';
    g.fillText('VANDANA', 150, 52);
    g.fillStyle = '#8fd0ff'; g.font = '600 24px Sora, sans-serif';
    g.fillText('S E C U R I T Y   S O L U T I O N S', 152, 100);
    g.fillStyle = '#ffb547'; g.font = '600 26px Sora, sans-serif'; g.fillText('CCTV · INSTALL · SERVICE · AMC', 640, 54);
  });
  const sign = new THREE.Mesh(new THREE.BoxGeometry(11.4, 1.3, 0.3), [std('#081030'), std('#081030'), std('#081030'), std('#081030'),
    new THREE.MeshBasicMaterial({ map: signTex, color: new THREE.Color(2.2, 2.2, 2.2) }), std('#081030')]);
  sign.position.set(0, 4.25, 4.2); shop.add(sign);

  // ── OFFICE tower ──
  const office = new THREE.Group(); office.position.set(-12, 0, -12); scene.add(office);
  const tower = new THREE.Mesh(boxGeo, facadeMat({ density: 0.62, coolShare: 0.75, base: '#121e46', floor: 2.6, col: 1.4 })); mats.push(tower.material);
  tower.scale.set(12, 34, 12); office.add(tower);
  box(12.2, 2.6, 12.2, glow('#bcd8ff', 1.2), 0, 1.3, 0, office); // lit lobby band
  const crown = glow(C.beamHot, 3.2);
  [[0, 6.05, 12.1, 0.15], [0, -6.05, 12.1, 0.15], [6.05, 0, 0.15, 12.1], [-6.05, 0, 0.15, 12.1]].forEach(([x, z, w, d]) => box(w, 0.18, d, crown, x, 34.1, z, office));
  box(0.15, 6, 0.15, std('#3a4466'), 3, 37, 3, office);
  const officeBeacon = box(0.45, 0.45, 0.45, glow(C.red, 4), 3, 40.2, 3, office);

  // ── FACTORY / warehouse ──
  const factory = new THREE.Group(); factory.position.set(13, 0, -14); scene.add(factory);
  const tin = std('#33405e', { metalness: 0.45, roughness: 0.55 });
  box(16, 6, 10, tin, 0, 3, 0, factory);
  for (let i = 0; i < 4; i++) {
    const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(4, 0); s.lineTo(4, 2.2); s.closePath();
    const saw = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 10, bevelEnabled: false }), tin);
    saw.position.set(-8 + i * 4, 6, -5); factory.add(saw);
    box(0.05, 1.8, 9.4, glow('#9fc4ff', 0.7), -8 + i * 4 + 4.06, 7.05, 0, factory);
  }
  [-4, 3].forEach((x) => { box(4.2, 4.2, 0.12, std('#5a6788', { metalness: 0.5 }), x, 2.1, 5.02, factory); box(4.2, 0.18, 0.2, glow('#ffd9a0', 4), x, 4.5, 5.1, factory); });
  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.9, 16, 14), std('#3c3f52')); chimney.position.set(6.5, 8, -3.5); factory.add(chimney);
  const chimneyLight = box(0.5, 0.5, 0.5, glow(C.red, 4), 6.5, 16.3, -3.5, factory);
  box(6, 2.6, 2.4, std('#7c2f2f', { metalness: 0.4 }), -5, 1.3, 8.2, factory);
  box(6, 2.6, 2.4, std('#2f5c7c', { metalness: 0.4 }), -5, 3.9, 8.2, factory);
  addCar(factory, 4.6, 8.2, Math.PI / 2, '#c9cfdb', true, 1.5);

  // ── Car helper (parked or traffic) ──
  function addCar(parent, x, z, rot, color, parked = false, scale = 1) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; g.scale.setScalar(scale);
    box(1.8, 0.7, 4, std(color, { metalness: 0.5, roughness: 0.35 }), 0, 0.55, 0, g);
    box(1.6, 0.55, 2.1, std('#0b1020', { metalness: 0.6, roughness: 0.2 }), 0, 1.15, -0.2, g);
    const hl = glow('#f4f7ff', parked ? 0.6 : 5), tl = glow('#ff2a2a', parked ? 0.8 : 4);
    box(0.4, 0.16, 0.06, hl, -0.6, 0.62, 2.01, g); box(0.4, 0.16, 0.06, hl, 0.6, 0.62, 2.01, g);
    box(0.4, 0.14, 0.06, tl, -0.65, 0.66, -2.01, g); box(0.4, 0.14, 0.06, tl, 0.65, 0.66, -2.01, g);
    parent.add(g); return g;
  }

  // ── Traffic ──
  const traffic = [];
  const carCols = ['#1b2440', '#5b1d26', '#d9dee8', '#24313f', '#8a6b2c', '#2d4b7a'];
  for (let i = 0; i < (mobile ? 14 : 24); i++) {
    const alongX = i % 2 === 0, lane = Math.floor(R() * 7) - 3, dir = R() < 0.5 ? 1 : -1;
    const g = addCar(scene, 0, 0, 0, carCols[i % carCols.length]);
    traffic.push({ g, alongX, fixed: lane * BLOCK + dir * 1.5, dir, speed: 7 + R() * 7, pos: (R() - 0.5) * 200 });
  }

  // ── CCTV camera models + coverage beams ──
  const camWhite = std('#e6eaf2', { roughness: 0.35, metalness: 0.2 });
  const lensMat = new THREE.MeshStandardMaterial({ color: '#05070d', roughness: 0.08, metalness: 0.9, emissive: '#10306a', emissiveIntensity: 0.6 });
  const ledMat = glow(C.red, 6);
  function bulletModel() {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.85, 16).rotateX(Math.PI / 2), camWhite); g.add(body);
    box(0.5, 0.05, 1.0, camWhite, 0, 0.25, 0.05, g);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.16, 18), lensMat); lens.position.z = 0.431; g.add(lens);
    box(0.05, 0.05, 0.03, ledMat, 0.12, 0.1, 0.44, g);
    box(0.08, 0.08, 0.5, camWhite, 0, -0.1, -0.55, g);
    return g;
  }
  function boxModel() {
    const g = new THREE.Group();
    box(0.36, 0.36, 0.7, std('#bfc6d4', { roughness: 0.4 }), 0, 0, 0, g);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.3, 14).rotateX(Math.PI / 2), std('#141824', { metalness: 0.7, roughness: 0.3 })); lens.position.z = 0.48; g.add(lens);
    const glass = new THREE.Mesh(new THREE.CircleGeometry(0.11, 16), lensMat); glass.position.z = 0.631; g.add(glass);
    box(0.05, 0.05, 0.03, ledMat, 0.12, 0.12, 0.36, g);
    return g;
  }
  function domeModel() {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 24), camWhite); g.add(base);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.33, 22, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: '#0a0f1e', roughness: 0.05, metalness: 0.8, emissive: '#0c2250', emissiveIntensity: 0.5 }));
    dome.position.y = -0.05; g.add(dome);
    box(0.05, 0.05, 0.05, ledMat, 0.18, -0.2, 0.18, g);
    return g;
  }
  function ptzModel() {
    const g = new THREE.Group();
    box(0.24, 0.5, 0.24, camWhite, 0, -0.25, 0, g);
    const head = new THREE.Group(); head.position.y = -0.7; g.add(head);
    const yoke = new THREE.Group(); head.add(yoke);
    box(0.08, 0.6, 0.3, camWhite, -0.38, -0.05, 0, yoke); box(0.08, 0.6, 0.3, camWhite, 0.38, -0.05, 0, yoke);
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 14), camWhite); ball.position.y = -0.2; yoke.add(ball);
    const win = new THREE.Mesh(new THREE.CircleGeometry(0.16, 18), lensMat); win.position.set(0, -0.2, 0.321); yoke.add(win);
    box(0.05, 0.05, 0.03, ledMat, 0.12, -0.05, 0.3, yoke);
    g.userData.yoke = yoke;
    return g;
  }

  const coneGeo = new THREE.ConeGeometry(1, 1, 40, 1, true).translate(0, -0.5, 0).rotateX(-Math.PI / 2);
  const footGeo = new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2);
  function beamMaterial(color) {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { uColor: { value: new THREE.Color(color) }, uOpacity: { value: 0 }, uTime },
      vertexShader: `varying float vT; varying vec3 vN; varying vec3 vV;
        void main(){ vT = position.z; vec4 wp = modelMatrix * vec4(position,1.);
          vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - wp.xyz);
          gl_Position = projectionMatrix * viewMatrix * wp; }`,
      fragmentShader: `uniform vec3 uColor; uniform float uOpacity; uniform float uTime;
        varying float vT; varying vec3 vN; varying vec3 vV;
        void main(){ float fres = 1. - abs(dot(normalize(vN), normalize(vV)));
          float band = fract(vT * 1.6 - uTime * .45);
          float scan = smoothstep(.0, .04, band) * (1. - smoothstep(.04, .14, band));
          float a = (.05 + .45 * pow(fres, 2.4)) * (1. - vT * .8) * .38 + scan * .07;
          gl_FragColor = vec4(uColor * (.8 + scan * .5), a * uOpacity); }`,
    });
  }
  function footMaterial(color) {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uColor: { value: new THREE.Color(color) }, uOpacity: { value: 0 }, uTime },
      vertexShader: `varying vec2 vUv; void main(){ vUv = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
      fragmentShader: `uniform vec3 uColor; uniform float uOpacity; uniform float uTime; varying vec2 vUv;
        void main(){ float r = length(vUv); float ring = smoothstep(.86,.95,r) * (1. - smoothstep(.95,1.,r));
          float pulse = smoothstep(.0,.05, fract(r - uTime*.5)) * (1. - smoothstep(.05,.18, fract(r - uTime*.5)));
          float a = (1. - smoothstep(.0, 1., r)) * .12 + ring * .3 + pulse * .06 * (1. - r);
          gl_FragColor = vec4(uColor, a * uOpacity); }`,
    });
  }

  const cams = []; // every installed camera
  const _v = new THREE.Vector3();
  function addCam(kind, pos, aim, { at = 0, half = 24, sweep = 0, sweepSpeed = 0.4, color = C.beam, group = null, demo = null } = {}) {
    const model = kind === 'dome' ? domeModel() : kind === 'ptz' ? ptzModel() : kind === 'box' ? boxModel() : bulletModel();
    model.position.set(...pos); scene.add(model);
    const cone = new THREE.Mesh(coneGeo, beamMaterial(color)); cone.position.set(...pos); cone.frustumCulled = false; scene.add(cone);
    const foot = new THREE.Mesh(footGeo, footMaterial(color)); foot.frustumCulled = false; scene.add(foot);
    const c = { kind, model, cone, foot, pos: new THREE.Vector3(...pos), aim: new THREE.Vector3(...aim), at, half: THREE.MathUtils.degToRad(half), sweep, sweepSpeed, phase: R() * 6.28, reveal: 0, group, demo, highlight: 0 };
    if (kind === 'dome') model.rotation.y = R() * 6.28;
    cams.push(c); return c;
  }
  const H = (g, x, y, z) => [g.position.x + x, y, g.position.z + z];

  // Shop (installs as we arrive for "services")
  addCam('bullet', H(shop, -5.8, 4.4, 4.3), H(shop, -3.5, 0, 9.5), { at: 1.45, group: 'shop' });
  addCam('bullet', H(shop, 5.8, 4.4, 4.3), H(shop, 3.5, 0, 9.5), { at: 1.6, group: 'shop' });
  addCam('dome', H(shop, 0, 3.45, 4.5), H(shop, 0, 0, 7.2), { at: 1.75, half: 34, group: 'shop' });
  // Demo pole at the crossroads — the four camera types
  const pole = new THREE.Group(); pole.position.set(3.8, 0, 3.8); scene.add(pole);
  box(0.22, 8.4, 0.22, std('#4b5675', { metalness: 0.6, roughness: 0.4 }), 0, 4.2, 0, pole);
  box(1.4, 0.12, 0.12, std('#4b5675', { metalness: 0.6 }), 0.7, 6.9, 0, pole);
  box(0.12, 0.12, 1.4, std('#4b5675', { metalness: 0.6 }), 0, 5.3, 0.7, pole);
  addCam('bullet', [4.1, 4.5, 4.4], [9, 0, 12], { at: 2.55, demo: 'hd', half: 20 });
  addCam('box', [3.5, 5.3, 5.2], [-3, 0, 12], { at: 2.6, demo: 'analog', half: 18 });
  addCam('dome', [5.2, 6.76, 3.8], [6, 0, 4], { at: 2.65, demo: 'ip', half: 36 });
  addCam('ptz', [3.8, 9.2, 3.8], [3.8, 0, -6], { at: 2.7, demo: 'ptz', half: 16, sweep: 1.2, sweepSpeed: 0.35 });
  // Home
  addCam('bullet', H(home, -4.3, 5.4, 4.3), H(home, -2, 0, 9.5), { at: 3.5, group: 'home' });
  addCam('dome', H(home, 0, 3.0, 4.4), H(home, 0, 0, 6.6), { at: 3.6, half: 34, group: 'home' });
  addCam('bullet', H(home, 4.3, 5.4, 4.3), H(home, 3.4, 0, 9), { at: 3.7, group: 'home' });
  addCam('bullet', H(home, -4.3, 5.4, -4.3), H(home, -6, 0, -8), { at: 3.8, group: 'home' });
  // Office
  addCam('bullet', H(office, -5.9, 3.6, 6.2), H(office, -8.5, 0, 9.5), { at: 5.45, group: 'office' });
  addCam('bullet', H(office, 5.9, 3.6, 6.2), H(office, 8.5, 0, 9.5), { at: 5.55, group: 'office' });
  addCam('bullet', H(office, 6.2, 3.6, -5.9), H(office, 9.5, 0, -8.5), { at: 5.65, group: 'office' });
  addCam('ptz', H(office, 0, 35.2, 5.6), H(office, 0, 0, 17), { at: 5.75, half: 12, sweep: 0.8, sweepSpeed: 0.25, group: 'office' });
  // Factory
  addCam('bullet', H(factory, -7.8, 5.6, 5.2), H(factory, -9, 0, 10), { at: 6.45, group: 'factory' });
  addCam('bullet', H(factory, 7.8, 5.6, 5.2), H(factory, 9, 0, 10), { at: 6.55, group: 'factory' });
  addCam('bullet', H(factory, -7.8, 5.6, -5.2), H(factory, -10, 0, -8), { at: 6.6, group: 'factory' });
  addCam('bullet', H(factory, 7.8, 5.6, -5.2), H(factory, 10, 0, -8), { at: 6.65, group: 'factory' });
  const yardPole = new THREE.Group(); yardPole.position.set(factory.position.x + 7.5, 0, factory.position.z + 9.5); scene.add(yardPole);
  box(0.2, 7.4, 0.2, std('#4b5675', { metalness: 0.6 }), 0, 3.7, 0, yardPole);
  addCam('ptz', [yardPole.position.x, 8.1, yardPole.position.z], [yardPole.position.x - 6, 0, yardPole.position.z - 2], { at: 6.75, half: 18, sweep: 1.5, sweepSpeed: 0.3, group: 'factory' });
  // Already-protected customer sites around town: sweeping beams for life
  const mid = bldg.filter((b) => { const r = Math.hypot(b.x, b.z); return r > 32 && r < 110 && b.h < 26; });
  for (let i = 0; i < (mobile ? 8 : 16); i++) {
    const b = mid[Math.floor(R() * mid.length)];
    const ex = b.x + (R() < 0.5 ? -1 : 1) * b.w / 2, ez = b.z + (R() < 0.5 ? -1 : 1) * b.d / 2;
    addCam('bullet', [ex, b.h + 0.3, ez], [ex + (ex - b.x) * 0.8, 0, ez + (ez - b.z) * 0.8], { at: -1, half: 18, sweep: 0.7, sweepSpeed: 0.2 + R() * 0.3, color: i % 4 === 0 ? C.amber : C.beam });
  }

  // ── Customer beacons: one light per customer (Numbers section) ──
  const BEACONS = 263;
  const bPos = new Float32Array(BEACONS * 3), bIdx = new Float32Array(BEACONS);
  for (let i = 0; i < BEACONS; i++) {
    const b = bldg[Math.floor(R() * bldg.length)];
    bPos.set([b.x + (R() - 0.5) * b.w * 0.6, b.h + 1.2, b.z + (R() - 0.5) * b.d * 0.6], i * 3);
    bIdx[i] = Math.hypot(b.x, b.z) / 200 + R() * 0.35; // ripple outward from the shop
  }
  const bGeo = new THREE.BufferGeometry();
  bGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3));
  bGeo.setAttribute('aIdx', new THREE.BufferAttribute(bIdx, 1));
  const beaconMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uReveal: { value: 0 }, uTime, uScale: { value: 1 } },
    vertexShader: `attribute float aIdx; uniform float uReveal, uTime, uScale; varying float vA;
      void main(){ float on = clamp((uReveal * 1.45 - aIdx) * 6., 0., 1.);
        vA = on * (.75 + .25 * sin(uTime * 2. + aIdx * 40.));
        vec4 mv = modelViewMatrix * vec4(position, 1.);
        gl_PointSize = (on * (1. + (1. - on) * 2.)) * 340. * uScale / -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying float vA; void main(){ vec2 d = gl_PointCoord - .5; float r = length(d);
        float core = 1. - smoothstep(.0, .16, r); float halo = 1. - smoothstep(.1, .5, r);
        gl_FragColor = vec4(vec3(.45,.75,1.) * (core * 3. + halo * .9), (core + halo * .5) * vA); }`,
  });
  const beacons = new THREE.Points(bGeo, beaconMat); beacons.frustumCulled = false; scene.add(beacons);

  // ── Sky: stars + moon ──
  const sCount = 1400, sPos = new Float32Array(sCount * 3);
  for (let i = 0; i < sCount; i++) {
    const th = R() * Math.PI * 2, ph = Math.acos(0.15 + R() * 0.85), rr = 480;
    sPos.set([rr * Math.sin(ph) * Math.cos(th), rr * Math.cos(ph), rr * Math.sin(ph) * Math.sin(th)], i * 3);
  }
  const stars = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(sPos, 3)),
    new THREE.PointsMaterial({ color: '#b9cbff', size: 1.4, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.8 }));
  scene.add(stars);
  const moonTex = canvasTex(256, 256, (g) => {
    const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    gr.addColorStop(0, '#fff'); gr.addColorStop(0.22, '#f4f1e6'); gr.addColorStop(0.26, 'rgba(160,190,255,.35)'); gr.addColorStop(1, 'rgba(60,90,200,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  });
  const moonSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonTex, fog: false, color: new THREE.Color(2, 2, 2), transparent: true, depthWrite: false }));
  moonSprite.position.set(-170, 150, -260); moonSprite.scale.setScalar(90); scene.add(moonSprite);

  // ── Post-processing ──
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), mobile ? 0.45 : 0.55, 0.35, 0.92);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  // ── Camera path ──
  const posCurve = new THREE.CatmullRomCurve3(SHOTS.map((s) => new THREE.Vector3(...s.p)), false, 'centripetal');
  const tgtCurve = new THREE.CatmullRomCurve3(SHOTS.map((s) => new THREE.Vector3(...s.t)), false, 'centripetal');
  const state = { target: 0, cur: 0, pointer: new THREE.Vector2(), ptr: new THREE.Vector2(), focus: null, focusK: 0, focusPos: new THREE.Vector3(), intro: reducedMotion ? 1 : 0, ox: 0, oy: 0, W: 1, H: 1, portrait: false, cutting: false, blackout: 0 };
  const introFrom = new THREE.Vector3(150, 150, 240);
  const camPos = new THREE.Vector3(), camTgt = new THREE.Vector3();

  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    state.W = w; state.H = h; state.portrait = h > w * 1.05;
    renderer.setSize(w, h, false); composer.setSize(w, h);
    bloom.resolution.set(w / 2, h / 2);
    camera.aspect = w / h; camera.fov = state.portrait ? 60 : 42; camera.updateProjectionMatrix();
    beaconMat.uniforms.uScale.value = h / 900;
  }
  resize(); window.addEventListener('resize', resize);

  function shotAt(s) {
    const n = SHOTS.length - 1, u = clamp01(s / n);
    posCurve.getPoint(u, camPos); tgtCurve.getPoint(u, camTgt);
    const i = Math.min(n - 1, Math.floor(s)), f = clamp01(s - i), k = f * f * (3 - 2 * f);
    const ox = THREE.MathUtils.lerp(SHOTS[i].ox, SHOTS[Math.min(n, i + 1)].ox, k);
    return ox;
  }

  // labels for the four properties
  const anchors = { home: new THREE.Vector3(-12, 10.4, 13), shop: new THREE.Vector3(12, 10.8, 15), office: new THREE.Vector3(-12, 37.5, -12), factory: new THREE.Vector3(13, 9.4, -14) };
  const proj = new THREE.Vector3();

  function update(dt, t) {
    uTime.value = t;
    mats.forEach((m) => (m.uniforms.uTime.value = t));
    // Follow the scroll like a drone — but never race. A big jump (dragging the scrollbar,
    // a nav click across the page) becomes a CCTV "feed switch": quick dark fade, cut, fade back in.
    const gap = state.target - state.cur;
    if (!state.cutting && Math.abs(gap) > (reducedMotion ? 0.6 : 1.8)) state.cutting = true;
    if (state.cutting) {
      state.blackout = Math.min(1, state.blackout + dt / 0.16);
      if (state.blackout >= 1) { state.cur = state.target - Math.sign(gap) * Math.min(Math.abs(gap), 0.3); state.cutting = false; }
    } else {
      state.blackout = Math.max(0, state.blackout - dt / 0.45);
      const maxStep = 1.5 * dt; // at most 1.5 shots per second, however fast the page scrolls
      state.cur += Math.max(-maxStep, Math.min(maxStep, gap * (1 - Math.exp(-dt * (reducedMotion ? 12 : 2.6)))));
    }
    state.ptr.lerp(state.pointer, 1 - Math.exp(-dt * 3));
    const s = state.cur;
    let ox = shotAt(s);
    // drone hover + pointer parallax
    const sway = reducedMotion ? 0 : 1;
    camPos.x += Math.sin(t * 0.5) * 0.35 * sway + state.ptr.x * 1.2;
    camPos.y += Math.sin(t * 0.8) * 0.2 * sway - state.ptr.y * 0.6;
    camPos.z += Math.cos(t * 0.4) * 0.35 * sway;
    // focus on a hovered camera type (section 3)
    state.focusK += ((state.focus ? 1 : 0) * clamp01(1 - Math.abs(s - 3) * 1.5) - state.focusK) * (1 - Math.exp(-dt * 4));
    if (state.focusK > 0.001) {
      camTgt.lerp(state.focusPos, state.focusK * 0.85);
      _v.copy(camPos).sub(state.focusPos).setLength(4.6).add(state.focusPos); _v.y += 0.5;
      camPos.lerp(_v, state.focusK * 0.6);
    }
    // intro swoop
    if (state.intro < 1) {
      state.intro = Math.min(1, state.intro + dt / 3.4);
      const k = easeOut(state.intro);
      camPos.lerpVectors(introFrom, camPos, k);
      ox *= k;
    }
    camera.position.copy(camPos); camera.lookAt(camTgt);
    // keep the subject beside the text: shift the frame, not the camera
    if (state.portrait) { state.ox += (0 - state.ox) * 0.1; state.oy += (0.1 - state.oy) * 0.1; }
    else { state.ox += (ox - state.ox) * (1 - Math.exp(-dt * 4)); state.oy += (0 - state.oy) * 0.1; }
    camera.setViewOffset(state.W, state.H, state.ox * state.W, state.oy * state.H, state.W, state.H);

    // cameras install + sweep
    for (const c of cams) {
      const goal = c.at < 0 ? 1 : clamp01((s - c.at) * 2.2 + 0.0001);
      c.reveal += (goal - c.reveal) * (1 - Math.exp(-dt * 5));
      const r = c.reveal;
      const pop = r <= 0.001 ? 0 : easeBack(clamp01(r * 1.4));
      const hi = c.highlight += ((state.focus && c.demo === state.focus ? 1 : 0) - c.highlight) * (1 - Math.exp(-dt * 6));
      c.model.scale.setScalar(Math.max(0.0001, pop * (1 + hi * 0.25)));
      // aim (with sweep)
      let aim = c.aim;
      if (c.sweep) {
        const a = Math.sin(t * c.sweepSpeed + c.phase) * c.sweep;
        const dx = c.aim.x - c.pos.x, dz = c.aim.z - c.pos.z;
        aim = _v.set(c.pos.x + dx * Math.cos(a) - dz * Math.sin(a), c.aim.y, c.pos.z + dx * Math.sin(a) + dz * Math.cos(a));
      }
      if (c.kind === 'ptz') { c.model.userData.yoke.parent.lookAt(aim.x, c.model.position.y - 0.7, aim.z); c.model.userData.yoke.rotation.x = 0.55; }
      else if (c.kind !== 'dome') c.model.lookAt(aim);
      const len = c.pos.distanceTo(aim), rad = Math.tan(c.half) * len;
      const grow = easeOut(clamp01((r - 0.35) / 0.65));
      c.cone.lookAt(aim);
      c.cone.scale.set(rad * Math.max(grow, 0.001), rad * Math.max(grow, 0.001), len * Math.max(grow, 0.001));
      const op = grow * (1 + hi * 0.7);
      c.cone.material.uniforms.uOpacity.value = op;
      c.cone.visible = c.foot.visible = grow > 0.002;
      c.foot.position.set(aim.x, 0.05, aim.z); c.foot.scale.setScalar(Math.max(0.001, rad * 0.9 * grow));
      c.foot.material.uniforms.uOpacity.value = op;
    }
    // beacons reveal between "places" and "numbers"
    beaconMat.uniforms.uReveal.value = clamp01((s - 8.3) / 1.0);
    // traffic
    for (const car of traffic) {
      car.pos += car.dir * car.speed * dt; if (car.pos > 110) car.pos = -110; if (car.pos < -110) car.pos = 110;
      if (car.alongX) { car.g.position.set(car.pos, 0, car.fixed); car.g.rotation.y = car.dir > 0 ? Math.PI / 2 : -Math.PI / 2; }
      else { car.g.position.set(car.fixed, 0, car.pos); car.g.rotation.y = car.dir > 0 ? 0 : Math.PI; }
    }
    const blink = (Math.sin(t * 3) > 0.6) ? 1 : 0.15;
    officeBeacon.visible = chimneyLight.visible = blink > 0.5;
    avi.visible = blink > 0.5;
  }

  const api = {
    renderer, camera,
    setShot(s) { state.target = s; },
    setPointer(x, y) { state.pointer.set(x, y); },
    focusType(id) {
      state.focus = id;
      const c = cams.find((k) => k.demo === id);
      if (c) state.focusPos.copy(c.pos);
    },
    labels() {
      const out = {};
      for (const [k, v] of Object.entries(anchors)) {
        proj.copy(v).project(camera);
        out[k] = { x: (proj.x * 0.5 + 0.5) * state.W, y: (-proj.y * 0.5 + 0.5) * state.H, vis: proj.z < 1 };
      }
      return out;
    },
    telemetry() { return { alt: camera.position.y, x: camera.position.x, z: camera.position.z, head: (THREE.MathUtils.radToDeg(Math.atan2(camTgt.x - camPos.x, camTgt.z - camPos.z)) + 360) % 360 }; },
    get shot() { return state.cur; },
    get blackout() { return state.blackout; },
    // Dev check: sample the drone path, report spots that pass through a building or brush a lamp post.
    debugPath() {
      const solids = bldg.map((b) => [b.x - b.w / 2, b.x + b.w / 2, b.z - b.d / 2, b.z + b.d / 2, b.h])
        .concat([[-16.6, -7.4, 9, 20.5, 8.9], [6, 18, 11, 19.4, 9.6], [-18, -6, -18, -6, 34.5], [5, 21, -19, -9, 8.3], [19, 21, -19, -15, 16.6]]);
      const bad = [], v = new THREE.Vector3();
      for (let s = 0; s <= SHOTS.length - 1; s += 0.02) {
        posCurve.getPoint(s / (SHOTS.length - 1), v);
        for (const [x0, x1, z0, z1, h] of solids) if (v.x > x0 - 1 && v.x < x1 + 1 && v.z > z0 - 1 && v.z < z1 + 1 && v.y < h + 1.5) { bad.push(`s=${s.toFixed(2)} inside box @${v.x.toFixed(1)},${v.y.toFixed(1)},${v.z.toFixed(1)}`); break; }
        if (v.y < 6.5) for (const [x, z] of lampPos) if (Math.hypot(v.x - x, v.z - z) < 3) { bad.push(`s=${s.toFixed(2)} lamp @${x},${z}`); break; }
      }
      return bad;
    },
  };

  let last = performance.now(), running = true, frames = 0, slow = 0;
  function loop(now) {
    if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const t = clock.getElapsedTime();
    update(dt, t);
    composer.render();
    // adaptive quality: if the device struggles, drop bloom + resolution once
    frames++; if (dt > 0.034) slow++;
    if (frames === 150 && slow > 90) { bloom.enabled = false; renderer.setPixelRatio(1); resize(); }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { last = performance.now(); } });
  return api;
}
