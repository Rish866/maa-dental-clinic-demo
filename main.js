import * as THREE from 'three';
import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js';

const form = document.querySelector('#appointment');
const formStatus = document.querySelector('#form-status');

form.addEventListener('input', () => { formStatus.textContent = ''; });
form.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = new FormData(form).get('patient').trim();
  formStatus.textContent = name
    ? `Thanks, ${name}. This was a demo. No appointment was booked.`
    : 'Please enter a sample name.';
});

// Positive values are inside an oval. Zero is its surface.
function oval(x, y, z, cx, cy, cz, rx, ry, rz) {
  return 1 - Math.hypot((x - cx) / rx, (y - cy) / ry, (z - cz) / rz);
}

function blend(a, b, softness) {
  const overlap = Math.max(softness - Math.abs(a - b), 0) / softness;
  return Math.max(a, b) + overlap * overlap * softness / 4;
}

function toothField(x, y, z) {
  // One broad crown with four rounded cusps on its chewing surface.
  let crown = oval(x, y, z, 0, 0.26, 0, 0.62, 0.51, 0.44);
  crown = blend(crown, oval(x, y, z, -0.31, 0.52, 0.17, 0.31, 0.29, 0.28), 0.5);
  crown = blend(crown, oval(x, y, z, 0.30, 0.51, 0.16, 0.31, 0.29, 0.29), 0.47);
  crown = blend(crown, oval(x, y, z, -0.28, 0.49, -0.21, 0.32, 0.29, 0.26), 0.44);
  crown = blend(crown, oval(x, y, z, 0.28, 0.47, -0.2, 0.32, 0.28, 0.27), 0.44);

  // Lean each root outward and narrow it toward the tip.
  const taper = Math.max(0, -y);
  const left = oval(x + taper * 0.16, y, z, -0.25, -0.26, 0.03, 0.22 - taper * 0.09, 0.59, 0.25 - taper * 0.1);
  const right = oval(x - taper * 0.12, y, z, 0.25, -0.22, -0.01, 0.21 - taper * 0.08, 0.55, 0.24 - taper * 0.09);
  return blend(blend(crown, left, 0.55), right, 0.55);
}

function makeTooth() {
  const enamel = new THREE.MeshPhysicalMaterial({
    color: 0xfff9ed,
    roughness: 0.3,
    clearcoat: 0.45,
    clearcoatRoughness: 0.24
  });
  const resolution = 56;
  const tooth = new MarchingCubes(resolution, enamel, false, false, 45000);
  tooth.isolation = 0;
  // Sample the shape on a grid. Marching Cubes builds a mesh where the field crosses zero.
  for (let z = 0; z < resolution; z += 1) {
    for (let y = 0; y < resolution; y += 1) {
      for (let x = 0; x < resolution; x += 1) {
        tooth.setCell(x, y, z, toothField(
          x * tooth.delta - 1, y * tooth.delta - 1, z * tooth.delta - 1
        ));
      }
    }
  }
  tooth.update();
  tooth.frustumCulled = false;
  tooth.scale.setScalar(1.47);
  return tooth;
}

function addShadow(scene) {
  // A soft contact shadow, painted onto a small transparent texture.
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const context = canvas.getContext('2d');
  const gradient = context.createRadialGradient(64, 64, 5, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(28, 86, 66, 0.40)');
  gradient.addColorStop(1, 'rgba(28, 86, 66, 0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.45, 1.8), new THREE.MeshBasicMaterial({
    map: texture, transparent: true, depthWrite: false
  }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -1.42;
  scene.add(shadow);
}

function startViewer() {
  const stage = document.querySelector('#tooth-stage');
  const viewer = document.querySelector('#viewer');
  const help = document.querySelector('#tooth-help');
  const reset = document.querySelector('#reset-tooth');
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  stage.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(33, 1, 0.1, 40);
  const tooth = makeTooth();
  const pivot = new THREE.Group();
  pivot.position.y = 0.15;
  pivot.rotation.order = 'YXZ';
  pivot.add(tooth);
  scene.add(pivot);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x79ab98, 2.05));
  const key = new THREE.DirectionalLight(0xfff8ec, 3.25);
  key.position.set(-3, 5, 4);
  const rim = new THREE.DirectionalLight(0xc1ffe7, 2.4);
  rim.position.set(2, 2, -4);
  scene.add(key, rim);
  addShadow(scene);

  const initial = { x: 0.23, y: -0.35 };
  function draw() {
    renderer.render(scene, camera);
  }
  function resetView() {
    pivot.rotation.set(initial.x, initial.y, -0.13);
    draw();
  }
  function resize() {
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.position.set(0, 0.55, Math.max(6.5, 5.4 / camera.aspect));
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    draw();
  }
  function rotate(x, y) {
    pivot.rotation.x = THREE.MathUtils.clamp(pivot.rotation.x + x, -1.3, 1.3);
    pivot.rotation.y += y;
    draw();
  }

  const canvas = renderer.domElement;
  let pointer;
  canvas.addEventListener('pointerdown', (event) => {
    if (pointer || event.button !== 0) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (pointer?.id !== event.pointerId) return;
    rotate((event.clientY - pointer.y) * 0.012, (event.clientX - pointer.x) * 0.012);
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    canvas.addEventListener(type, (event) => {
      if (pointer?.id === event.pointerId) pointer = undefined;
    });
  }

  const arrowSteps = {
    ArrowLeft: [0, -0.2], ArrowRight: [0, 0.2], ArrowUp: [-0.2, 0], ArrowDown: [0.2, 0]
  };
  stage.addEventListener('keydown', (event) => {
    const step = arrowSteps[event.key];
    if (!Array.isArray(step)) return;
    event.preventDefault();
    rotate(...step);
  });
  reset.addEventListener('click', resetView);
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    viewer.classList.remove('ready');
    reset.hidden = true;
    stage.removeAttribute('tabindex');
    help.textContent = '3D viewer temporarily unavailable';
  });
  function showViewer() {
    viewer.classList.add('ready');
    reset.hidden = false;
    stage.tabIndex = 0;
    help.textContent = '↔  Drag or use arrow keys';
  }
  canvas.addEventListener('webglcontextrestored', () => {
    resize();
    showViewer();
  });

  resize();
  resetView();
  new ResizeObserver(resize).observe(stage);
  showViewer();
}

try {
  startViewer();
} catch (error) {
  document.querySelector('#tooth-stage canvas')?.remove();
  document.querySelector('#tooth-help').textContent = '3D viewer unavailable on this device';
  console.warn('Unable to start the 3D viewer.', error);
}
