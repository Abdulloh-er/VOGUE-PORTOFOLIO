import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.js';

const canvas = document.querySelector('#world');
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');

if (canvas && !motionPreference.matches) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 10;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: window.devicePixelRatio < 2 });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.7));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;

  const objectGroup = new THREE.Group();
  scene.add(objectGroup);

  const coreGeometry = new THREE.IcosahedronGeometry(1.65, 2);
  const coreMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x9db54a,
    metalness: 0.72,
    roughness: 0.24,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
    wireframe: false,
    flatShading: true,
  });
  const core = new THREE.Mesh(coreGeometry, coreMaterial);
  objectGroup.add(core);

  const wire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.69, 1),
    new THREE.MeshBasicMaterial({ color: 0xd7ff54, wireframe: true, transparent: true, opacity: 0.22 }),
  );
  objectGroup.add(wire);

  const ringMaterial = new THREE.MeshBasicMaterial({ color: 0xd7ff54, transparent: true, opacity: 0.72, side: THREE.DoubleSide });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.012, 8, 160), ringMaterial);
  ring.rotation.set(1.05, 0.3, -0.5);
  objectGroup.add(ring);

  const secondaryRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.75, 0.006, 6, 160),
    new THREE.MeshBasicMaterial({ color: 0xe9ebdd, transparent: true, opacity: 0.28 }),
  );
  secondaryRing.rotation.set(0.52, -0.65, 0.8);
  objectGroup.add(secondaryRing);

  const bead = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 20, 20),
    new THREE.MeshBasicMaterial({ color: 0xeaff9b }),
  );
  const beadPath = new THREE.Object3D();
  beadPath.rotation.copy(ring.rotation);
  scene.add(beadPath);
  bead.position.set(2.35, 0, 0);
  beadPath.add(bead);

  const ambient = new THREE.AmbientLight(0xc8d4a0, 1.2);
  const keyLight = new THREE.PointLight(0xe4ff91, 52, 18);
  keyLight.position.set(3.6, 3.5, 5);
  const rimLight = new THREE.PointLight(0x7584ff, 22, 16);
  rimLight.position.set(-4, -2, 1);
  scene.add(ambient, keyLight, rimLight);

  const particleCount = window.innerWidth < 700 ? 450 : 1000;
  const particlePositions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i += 1) {
    const i3 = i * 3;
    particlePositions[i3] = (Math.random() - 0.5) * 23;
    particlePositions[i3 + 1] = (Math.random() - 0.5) * 15;
    particlePositions[i3 + 2] = (Math.random() - 0.5) * 12 - 2;
  }
  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  const particles = new THREE.Points(
    particleGeometry,
    new THREE.PointsMaterial({ color: 0xe7efc7, size: 0.018, transparent: true, opacity: 0.58, sizeAttenuation: true }),
  );
  scene.add(particles);

  const pointer = { x: 0, y: 0 };
  const targetPointer = { x: 0, y: 0 };
  let frameId;
  let lastFrame = 0;

  const resize = () => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    camera.aspect = width / height;
    camera.position.z = width < 700 ? 12 : 10;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, width < 700 ? 1.25 : 1.7));
    renderer.setSize(width, height);
    objectGroup.position.x = width < 700 ? 1.25 : 2.5;
    objectGroup.scale.setScalar(width < 700 ? 0.66 : 1);
  };

  const onPointerMove = (event) => {
    targetPointer.x = (event.clientX / window.innerWidth - 0.5) * 2;
    targetPointer.y = (event.clientY / window.innerHeight - 0.5) * 2;
  };

  const render = (time) => {
    frameId = window.requestAnimationFrame(render);
    if (time - lastFrame < 30) return;
    lastFrame = time;

    const scrollProgress = window.portfolioScrollProgress || 0;
    pointer.x += (targetPointer.x - pointer.x) * 0.035;
    pointer.y += (targetPointer.y - pointer.y) * 0.035;

    objectGroup.rotation.y += 0.0015;
    objectGroup.rotation.x = Math.sin(time * 0.00028) * 0.12 + pointer.y * 0.08 + scrollProgress * 2.3;
    objectGroup.rotation.z = pointer.x * 0.08 + scrollProgress * 0.55;
    objectGroup.position.y = Math.sin(time * 0.00042) * 0.13 - scrollProgress * 1.1;
    wire.rotation.y = -objectGroup.rotation.y * 0.8;
    wire.rotation.x = -objectGroup.rotation.x * 0.7;
    ring.rotation.z -= 0.0007;
    secondaryRing.rotation.y += 0.0008;
    beadPath.rotation.z += 0.004;
    particles.rotation.y = pointer.x * 0.025 + scrollProgress * 0.12;
    particles.position.y = scrollProgress * 0.65;

    renderer.render(scene, camera);
  };

  resize();
  window.addEventListener('resize', resize, { passive: true });
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      window.cancelAnimationFrame(frameId);
    } else {
      frameId = window.requestAnimationFrame(render);
    }
  });
  frameId = window.requestAnimationFrame(render);
}
