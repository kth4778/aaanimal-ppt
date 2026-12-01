// 실제 GLB(앱·C 프로그램이 만든 파일)를 발표 화면에서 돌려 보는 작은 3D 보기.
// 장이 켜질 때 WebGL을 만들고(mount), 떠날 때 버린다(unmount) — 브라우저의 WebGL 창 수 제한 때문.
import * as THREE from 'three';
import { GLTFLoader } from '../vendor/three/jsm/loaders/GLTFLoader.js';

const cache = new Map();
const load = url => { if (!cache.has(url)) cache.set(url, new GLTFLoader().loadAsync(url)); return cache.get(url); };

export function viewer(box, url, o = {}) {
  let r = null, raf = 0, model = null, wire = null, token = 0, spin = o.spin ?? 0.35, t0 = 0;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(o.fov || 26, 1, 0.01, 100);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x8f8574, o.dark ? 2.2 : 2.6));
  const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(2.5, 4, 3); scene.add(sun);
  const rim = new THREE.DirectionalLight(0xffffff, 0.8); rim.position.set(-3, 2, -2); scene.add(rim);
  const pivot = new THREE.Group(); scene.add(pivot);

  async function place(u) {
    const my = ++token;
    const g = await load(u);
    if (my !== token) return;
    if (model) pivot.remove(model);
    if (wire) { pivot.remove(wire); wire = null; }
    model = g.scene.clone(true);
    model.traverse(m => { if (m.isMesh) { m.material = m.material.clone(); m.material.flatShading = !!o.flat; m.material.roughness = 0.85; m.material.metalness = 0; m.material.needsUpdate = true; } });
    // 크기·가운데 맞추기(긴 변 = 2)
    const b = new THREE.Box3().setFromObject(model), c = b.getCenter(new THREE.Vector3()), sz = b.getSize(new THREE.Vector3());
    const k = 2 / Math.max(sz.x, sz.y, sz.z);
    model.position.sub(c).multiplyScalar(k); model.scale.setScalar(k);
    pivot.add(model);
    if (o.wire) {
      const grp = new THREE.Group();
      model.updateMatrixWorld(true);
      // 돌고 있는 받침(pivot)의 회전을 빼고 모델 기준으로만 — 안 빼면 바꿔 끼울 때마다 선이 한 번 더 돌아간다
      const inv = pivot.matrixWorld.clone().invert();
      model.traverse(m => { if (m.isMesh) { const w = new THREE.LineSegments(new THREE.WireframeGeometry(m.geometry), new THREE.LineBasicMaterial({ color: o.wireColor || 0x16201d, transparent: true, opacity: o.wire })); w.matrixAutoUpdate = false; w.matrix.copy(inv).multiply(m.matrixWorld); grp.add(w); } });
      wire = grp; pivot.add(wire);
    }
    frame();
  }
  function size() {
    if (!r) return;
    const w = box.clientWidth, hh = box.clientHeight;
    r.setSize(w, hh, false); cam.aspect = w / hh;
    const d = o.dist || 4.6;
    cam.position.set(Math.sin(o.camYaw || 0) * d, o.camY ?? 0.55, Math.cos(o.camYaw || 0) * d); cam.lookAt(0, o.lookY ?? -0.05, 0);
    cam.updateProjectionMatrix();
  }
  function frame() { if (r) r.render(scene, cam); }
  function tick(now) {
    if (!t0) t0 = now;
    pivot.rotation.y = (o.yaw || 0) + ((now - t0) / 1000) * spin;
    frame(); raf = requestAnimationFrame(tick);
  }
  return {
    async mount(animate) {
      if (!r) {
        r = new THREE.WebGLRenderer({ antialias: true, alpha: !o.bg, preserveDrawingBuffer: false });
        r.setPixelRatio(Math.min(2, devicePixelRatio));
        r.outputColorSpace = THREE.SRGBColorSpace;
        if (o.bg) r.setClearColor(o.bg, 1);
        box.prepend(r.domElement);
        size();
      }
      pivot.rotation.y = o.yaw || 0;
      await place(url);
      cancelAnimationFrame(raf); t0 = 0;
      if (animate && spin) raf = requestAnimationFrame(tick); else frame();
    },
    unmount() {
      cancelAnimationFrame(raf); raf = 0;
      if (r) { r.dispose(); r.forceContextLoss?.(); r.domElement.remove(); r = null; }
    },
    set(u) { url = u; if (r) place(u); },
    setSpin(v) { spin = v; },
  };
}
