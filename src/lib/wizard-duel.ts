import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

type DuelCharacter = {
  root: THREE.Group;
  materials: THREE.Material[];
  wandTip: THREE.Object3D;
};

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (value: number) => {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
};

function material(
  color: number,
  options: Partial<THREE.MeshStandardMaterialParameters> = {},
) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: 0.82,
    metalness: 0.02,
    ...options,
  });
}

function mesh(
  geometry: THREE.BufferGeometry,
  surface: THREE.Material,
  parent: THREE.Object3D,
  position: [number, number, number],
  scale?: [number, number, number],
) {
  const object = new THREE.Mesh(geometry, surface);
  object.position.set(...position);
  if (scale) object.scale.set(...scale);
  parent.add(object);
  return object;
}

function buildWizard(kind: 'harry' | 'voldemort'): DuelCharacter {
  const isHarry = kind === 'harry';
  const root = new THREE.Group();
  const materials: THREE.Material[] = [];
  const skin = material(isHarry ? 0xd3aa8b : 0xc9cbc5, { roughness: 0.94, flatShading: true });
  const robe = material(isHarry ? 0x211f31 : 0x111216, { roughness: 0.98 });
  const robeEdge = material(isHarry ? 0x6c2831 : 0x29252a, { roughness: 0.9 });
  const hair = material(isHarry ? 0x17171b : 0xd2c7c1, { roughness: 0.88 });
  const wandMaterial = material(0x8d6544, { color: 0x8d6544, roughness: 0.72 });
  const dark = material(0x111114, { roughness: 0.6 });
  materials.push(skin, robe, robeEdge, hair, wandMaterial, dark);

  // Layered, sculptural robes and sleeves keep the silhouettes readable at a distance.
  mesh(new THREE.ConeGeometry(0.82, 2.25, 18, 1), robe, root, [0, 1.06, 0]);
  mesh(new THREE.SphereGeometry(0.55, 18, 14), robe, root, [0, 1.93, 0], [1.1, 0.72, 0.75]);
  mesh(new THREE.BoxGeometry(0.08, 1.74, 0.08), robeEdge, root, [0, 1.04, 0.42]);
  mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.28, 12), skin, root, [0, 2.1, 0]);

  const armY = 1.84;
  const armX = isHarry ? 0.52 : -0.52;
  const shoulder = mesh(new THREE.SphereGeometry(0.29, 14, 12), robe, root, [armX * 0.68, armY, 0.02]);
  shoulder.rotation.z = isHarry ? -0.35 : 0.35;
  const sleeve = mesh(new THREE.CylinderGeometry(0.17, 0.21, 0.8, 12), robe, root, [armX, armY + 0.14, 0.08]);
  sleeve.rotation.z = isHarry ? -0.78 : 0.78;
  const handX = isHarry ? 0.76 : -0.76;
  mesh(new THREE.SphereGeometry(0.12, 12, 10), skin, root, [handX, 2.12, 0.1]);

  // Give each character a readable face silhouette before adding small features.
  const head = mesh(
    new THREE.SphereGeometry(0.4, 22, 18),
    skin,
    root,
    [0, 2.55, 0.02],
    [0.88, 1.15, 0.8],
  );
  if (!isHarry) head.scale.set(0.82, 1.23, 0.76);

  if (isHarry) {
    mesh(
      new THREE.SphereGeometry(0.43, 20, 12, 0, Math.PI * 2, 0, 1.25),
      hair,
      root,
      [0, 2.76, 0.01],
      [1.02, 0.84, 0.86],
    );
    for (const x of [-0.24, -0.06, 0.13, 0.3]) {
      const fringe = mesh(new THREE.ConeGeometry(0.105, 0.3, 7), hair, root, [x, 2.67, 0.3]);
      fringe.rotation.z = x * 1.7;
    }
    const glasses = new THREE.MeshBasicMaterial({ color: 0x17181b });
    const eyeWhite = new THREE.MeshBasicMaterial({ color: 0xe9ddc7 });
    materials.push(glasses, eyeWhite);
    const ringGeo = new THREE.TorusGeometry(0.145, 0.018, 6, 20);
    mesh(ringGeo, glasses, root, [-0.15, 2.56, 0.365]);
    mesh(ringGeo, glasses, root, [0.15, 2.56, 0.365]);
    mesh(new THREE.BoxGeometry(0.085, 0.02, 0.02), glasses, root, [0, 2.57, 0.368]);
    mesh(new THREE.BoxGeometry(0.11, 0.016, 0.018), glasses, root, [-0.31, 2.57, 0.33]);
    mesh(new THREE.BoxGeometry(0.11, 0.016, 0.018), glasses, root, [0.31, 2.57, 0.33]);

    // Brow line, bridge, nose, and mouth keep the face from reading as a blank mask.
    for (const x of [-0.15, 0.15]) {
      const brow = mesh(new THREE.BoxGeometry(0.12, 0.025, 0.025), hair, root, [x, 2.69, 0.345]);
      brow.rotation.z = x < 0 ? 0.08 : -0.08;
      mesh(new THREE.SphereGeometry(0.047, 10, 8), eyeWhite, root, [x, 2.56, 0.35], [1, 0.82, 0.45]);
      mesh(new THREE.SphereGeometry(0.026, 10, 8), dark, root, [x, 2.56, 0.378], [0.82, 1, 0.4]);
    }
    mesh(new THREE.SphereGeometry(0.1, 10, 8), skin, root, [0, 2.46, 0.338], [0.75, 1.15, 0.78]);
    const mouth = new THREE.MeshBasicMaterial({ color: 0x764d47 });
    materials.push(mouth);
    mesh(new THREE.BoxGeometry(0.13, 0.018, 0.012), mouth, root, [0, 2.3, 0.335]);

    const scar = new THREE.MeshBasicMaterial({ color: 0xb85d51 });
    materials.push(scar);
    const lightning = new THREE.Shape();
    lightning.moveTo(-0.08, 0.11);
    lightning.lineTo(0.025, 0.2);
    lightning.lineTo(-0.005, 0.105);
    lightning.lineTo(0.075, 0.1);
    lightning.lineTo(-0.08, -0.12);
    lightning.lineTo(-0.035, -0.015);
    lightning.lineTo(-0.12, -0.01);
    lightning.closePath();
    mesh(new THREE.ShapeGeometry(lightning), scar, root, [-0.12, 2.94, 0.372]);
  } else {
    const socket = new THREE.MeshBasicMaterial({ color: 0x8c8785 });
    const iris = new THREE.MeshBasicMaterial({ color: 0x9d292b });
    const pupil = new THREE.MeshBasicMaterial({ color: 0x210f12 });
    const mouth = new THREE.MeshBasicMaterial({ color: 0x5a4548 });
    materials.push(socket, iris, pupil, mouth);
    for (const x of [-0.15, 0.15]) {
      // Narrow, low-set eyes: smoky sockets, red irises, and a black slit pupil.
      mesh(new THREE.SphereGeometry(0.09, 12, 8), socket, root, [x, 2.62, 0.322], [1.05, 0.43, 0.28]);
      mesh(new THREE.SphereGeometry(0.036, 10, 8), iris, root, [x, 2.62, 0.348], [0.8, 0.8, 0.5]);
      mesh(new THREE.SphereGeometry(0.014, 8, 6), pupil, root, [x, 2.62, 0.362], [0.65, 1.4, 0.45]);
    }
    // Voldemort's flat, nose-less center and two dark slits are his defining feature.
    const flatNose = mesh(new THREE.SphereGeometry(0.075, 10, 8), skin, root, [0, 2.48, 0.319], [0.66, 0.82, 0.2]);
    flatNose.scale.z = 0.16;
    for (const x of [-0.045, 0.045]) {
      mesh(new THREE.SphereGeometry(0.018, 8, 6), pupil, root, [x, 2.45, 0.337], [1.2, 0.5, 0.4]);
    }
    mesh(new THREE.BoxGeometry(0.18, 0.018, 0.012), mouth, root, [0, 2.31, 0.324]);
    for (const x of [-0.29, 0.29]) {
      const crease = mesh(new THREE.BoxGeometry(0.11, 0.012, 0.01), socket, root, [x, 2.39, 0.292]);
      crease.rotation.z = x < 0 ? -0.22 : 0.22;
    }
  }

  // Fine bronze piping catches the warm key light without turning the robes shiny.
  if (isHarry) {
    const trim = new THREE.MeshBasicMaterial({ color: 0xb9854b });
    materials.push(trim);
    const scarf = mesh(new THREE.BoxGeometry(0.19, 0.77, 0.045), robeEdge, root, [0.13, 1.66, 0.39]);
    scarf.rotation.z = -0.16;
    mesh(new THREE.BoxGeometry(0.035, 0.66, 0.01), trim, root, [0.13, 1.66, 0.42]).rotation.z = -0.16;
  }

  const wand = mesh(new THREE.CylinderGeometry(0.018, 0.032, 0.92, 8), wandMaterial, root, [handX + (isHarry ? 0.35 : -0.35), 2.28, 0.12]);
  wand.rotation.z = isHarry ? -Math.PI / 2 + 0.08 : Math.PI / 2 - 0.08;
  const wandTip = new THREE.Object3D();
  wandTip.position.set(isHarry ? 1.3 : -1.3, 2.32, 0.12);
  root.add(wandTip);

  return { root, materials, wandTip };
}

function addCastle(scene: THREE.Scene) {
  const stone = new THREE.MeshStandardMaterial({ color: 0x15151d, roughness: 1, flatShading: true });
  const towerGeo = new THREE.CylinderGeometry(0.16, 0.23, 1, 7, 1, false);
  const roofGeo = new THREE.ConeGeometry(0.24, 0.5, 7, 1);
  const wallGeo = new THREE.BoxGeometry(1, 1, 0.8);
  for (let i = 0; i < 13; i++) {
    const x = -9.3 + i * 1.55;
    const baseY = -1.55 + Math.sin(i * 1.7) * 0.45;
    const width = 0.7 + ((i * 7) % 5) * 0.15;
    const wall = mesh(wallGeo, stone, scene, [x, baseY + 0.45, -4.1], [width, 1.8 + (i % 3) * 0.35, 0.55]);
    wall.rotation.y = Math.sin(i) * 0.08;
    const towerHeight = 1.2 + ((i * 3) % 4) * 0.4;
    mesh(towerGeo, stone, scene, [x + 0.05, baseY + 1.3, -4.08], [1, towerHeight, 1]);
    mesh(roofGeo, stone, scene, [x + 0.05, baseY + 1.3 + towerHeight * 0.55, -4.08]);
  }

  const windowMaterial = new THREE.MeshBasicMaterial({ color: 0xd0a45e, transparent: true, opacity: 0.6 });
  for (let i = 0; i < 24; i++) {
    const x = -8.7 + ((i * 13) % 17) * 1.03;
    const y = -0.85 + ((i * 7) % 4) * 0.48;
    mesh(new THREE.PlaneGeometry(0.06, 0.13), windowMaterial, scene, [x, y, -3.78]);
  }
}

function addStars(scene: THREE.Scene) {
  const count = 170;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 23;
    positions[i * 3 + 1] = -0.4 + Math.random() * 9;
    positions[i * 3 + 2] = -3 + Math.random() * 2;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const points = new THREE.Points(
    geometry,
    new THREE.PointsMaterial({ color: 0xe4ca98, size: 0.025, transparent: true, opacity: 0.62, sizeAttenuation: true }),
  );
  scene.add(points);
  return { geometry, material: points.material };
}

export function mountWizardDuel(root: HTMLElement, canvas: HTMLCanvasElement) {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: false, antialias: true, powerPreference: 'low-power' });
  } catch {
    return;
  }

  root.dataset.duelLive = '';
  const stage = root.querySelector<HTMLElement>('[data-duel-stage]');
  const names = root.querySelector<HTMLElement>('.duel__names');
  const caption = root.querySelector<HTMLElement>('[data-duel-caption]');
  if (!stage) return;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(stage.clientWidth, stage.clientHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x08090d);
  scene.fog = new THREE.Fog(0x08090d, 9, 23);

  const camera = new THREE.PerspectiveCamera(36, stage.clientWidth / stage.clientHeight, 0.1, 80);
  camera.position.set(0, 0.45, 11.5);
  camera.lookAt(0, 1.05, 0);

  scene.add(new THREE.HemisphereLight(0x8b9ab7, 0x17131b, 1.25));
  const warmKey = new THREE.DirectionalLight(0xf6d5a3, 3.1);
  warmKey.position.set(-4, 7, 6);
  scene.add(warmKey);
  const coolRim = new THREE.DirectionalLight(0x7d9bd1, 2.2);
  coolRim.position.set(4, 3, -3);
  scene.add(coolRim);
  const redRim = new THREE.PointLight(0x9c2742, 9, 7, 2);
  redRim.position.set(4.4, 1.6, 2);
  scene.add(redRim);
  const candleLight = new THREE.PointLight(0xf0b85d, 5, 16, 2);
  candleLight.position.set(-3, 3, 1);
  scene.add(candleLight);

  addCastle(scene);
  const starField = addStars(scene);

  const harry = buildWizard('harry');
  const voldemort = buildWizard('voldemort');
  harry.root.position.set(0, -1.62, 0.1);
  voldemort.root.position.set(5.4, -1.62, -0.15);
  voldemort.root.scale.setScalar(1.06);
  scene.add(harry.root, voldemort.root);

  const beamMaterial = new THREE.MeshBasicMaterial({ color: 0xf1d79c, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const beamCoreMaterial = new THREE.MeshBasicMaterial({ color: 0xfff1c9, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const beamGeo = new THREE.CylinderGeometry(0.065, 0.035, 1, 12, 1, true);
  const beamCoreGeo = new THREE.CylinderGeometry(0.018, 0.012, 1, 8, 1, true);
  const leftBeam = new THREE.Mesh(beamGeo, beamMaterial);
  const rightBeam = new THREE.Mesh(beamGeo, beamMaterial.clone());
  const leftCore = new THREE.Mesh(beamCoreGeo, beamCoreMaterial);
  const rightCore = new THREE.Mesh(beamCoreGeo, beamCoreMaterial.clone());
  scene.add(leftBeam, rightBeam, leftCore, rightCore);

  const impact = new THREE.Group();
  const impactMat = new THREE.MeshBasicMaterial({ color: 0xffefc0, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const glowMat = new THREE.MeshBasicMaterial({ color: 0xd5ad65, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 2), impactMat);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.012, 6, 48), glowMat);
  const haloOuter = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.008, 6, 48), glowMat.clone());
  impact.add(orb, halo, haloOuter);
  scene.add(impact);
  const impactLight = new THREE.PointLight(0xffd995, 0, 5, 2);
  scene.add(impactLight);

  const vectorA = new THREE.Vector3();
  const vectorB = new THREE.Vector3();
  const vectorC = new THREE.Vector3();
  const vectorD = new THREE.Vector3();
  const vectorE = new THREE.Vector3();
  const beamDirection = new THREE.Vector3();
  const midpoint = new THREE.Vector3();
  const axis = new THREE.Vector3(0, 1, 0);
  const placeBeam = (beam: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) => {
    midpoint.copy(a).add(b).multiplyScalar(0.5);
    const direction = beamDirection.copy(b).sub(a);
    beam.position.copy(midpoint);
    beam.quaternion.setFromUnitVectors(axis, direction.clone().normalize());
    beam.scale.set(1, direction.length(), 1);
  };

  const viewport = { width: stage.clientWidth, height: stage.clientHeight };
  const resize = () => {
    viewport.width = stage.clientWidth || window.innerWidth;
    viewport.height = stage.clientHeight || window.innerHeight;
    renderer.setSize(viewport.width, viewport.height, false);
    camera.aspect = viewport.width / viewport.height;
    const narrow = viewport.width < 700;
    camera.fov = narrow ? 43 : 36;
    camera.position.z = narrow ? 13.4 : 11.5;
    camera.updateProjectionMatrix();
  };
  resize();
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(stage);

  const state = { progress: 0 };
  const identity = root.querySelector<HTMLElement>('.duel__identity');
  const actions = root.querySelector<HTMLElement>('[data-duel-actions]');
  const harryLabel = root.querySelector<HTMLElement>('[data-duel-harry-label]');
  const voldemortLabel = root.querySelector<HTMLElement>('[data-duel-voldemort-label]');
  let disposed = false;

  const render = () => {
    const p = clamp01(state.progress);
    const side = smooth((p - 0.02) / 0.66);
    const connection = smooth((p - 0.42) / 0.32);
    const mobile = viewport.width < 700;
    const intro = smooth((p - 0.02) / 0.2);
    if (identity) {
      identity.style.opacity = `${1 - intro}`;
      identity.style.transform = `translateY(${-18 * intro}px)`;
    }
    if (actions) actions.inert = intro > 0.5;
    const spread = mobile ? 1.22 : 2.15;
    harry.root.position.x = -spread * side;
    voldemort.root.position.x = 5.4 + (-5.4 + spread) * side;
    voldemort.root.position.z = -0.6 + 0.45 * side;

    const showVoldemort = smooth((p - 0.18) / 0.3);
    voldemort.materials.forEach((item) => {
      item.transparent = true;
      (item as THREE.MeshStandardMaterial).opacity = showVoldemort;
    });
    if (voldemortLabel) voldemortLabel.style.opacity = `${showVoldemort}`;
    if (harryLabel) harryLabel.style.opacity = `${smooth((p - 0.08) / 0.24)}`;
    if (names) {
      names.style.opacity = `${smooth((p - 0.2) / 0.2)}`;
      names.style.transform = `translateY(${(1 - smooth((p - 0.2) / 0.2)) * 16}px)`;
    }
    if (caption) {
      const reveal = smooth((p - 0.67) / 0.14) * (1 - smooth((p - 0.91) / 0.08));
      caption.style.opacity = `${reveal}`;
      caption.style.transform = `translate(-50%, ${10 - reveal * 10}px)`;
    }

    harry.root.rotation.y = -0.05 - side * 0.12;
    voldemort.root.rotation.y = -0.12 + side * 0.08;
    const compact = mobile ? 0.8 : 1;
    harry.root.scale.setScalar(compact * (1 - 0.06 * side));
    voldemort.root.scale.setScalar(compact * 1.06);

    harry.root.updateMatrixWorld(true);
    voldemort.root.updateMatrixWorld(true);
    harry.wandTip.getWorldPosition(vectorA);
    voldemort.wandTip.getWorldPosition(vectorB);
    const center = vectorC.set(0, 0.7, 0.25);
    const leftTip = vectorD.copy(vectorA).lerp(center, connection);
    const rightTip = vectorE.copy(vectorB).lerp(center, connection);
    placeBeam(leftBeam, vectorA, leftTip);
    placeBeam(leftCore, vectorA, leftTip);
    placeBeam(rightBeam, vectorB, rightTip);
    placeBeam(rightCore, vectorB, rightTip);
    [beamMaterial, (rightBeam.material as THREE.Material), beamCoreMaterial, (rightCore.material as THREE.Material)].forEach((item) => {
      (item as THREE.MeshBasicMaterial).opacity = connection * 0.68;
    });
    const clash = smooth((p - 0.64) / 0.14) * (1 - smooth((p - 0.94) / 0.06));
    impact.position.copy(center);
    impact.scale.setScalar(0.4 + clash * (0.62 + 0.11 * Math.sin(p * Math.PI * 28)));
    impactMat.opacity = clash * 0.9;
    glowMat.opacity = clash * 0.54;
    (haloOuter.material as THREE.MeshBasicMaterial).opacity = clash * 0.32;
    halo.rotation.z = p * 1.4;
    haloOuter.rotation.z = -p * 1.1;
    impactLight.position.copy(center);
    impactLight.intensity = clash * 14;
    redRim.intensity = 8 + (1 - showVoldemort) * 3;

    const cameraEase = smooth((p - 0.74) / 0.26);
    camera.position.x = (mobile ? 0 : 0.22) * side;
    camera.position.y = 0.45 + cameraEase * 0.18;
    camera.lookAt(0, 1.05, 0);
    renderer.render(scene, camera);
  };

  const trigger = ScrollTrigger.create({
    trigger: root,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    onUpdate(self) {
      state.progress = self.progress;
      render();
    },
  });
  state.progress = trigger.progress;

  const onResize = () => { resize(); render(); };
  window.addEventListener('resize', onResize, { passive: true });
  ScrollTrigger.addEventListener('refresh', render);
  render();
  ScrollTrigger.refresh();

  return {
    destroy() {
      if (disposed) return;
      disposed = true;
      trigger.kill();
      resizeObserver.disconnect();
      window.removeEventListener('resize', onResize);
      ScrollTrigger.removeEventListener('refresh', render);
      scene.traverse((item) => {
        if (item instanceof THREE.Mesh || item instanceof THREE.Points) {
          item.geometry.dispose();
          const itemMaterials = Array.isArray(item.material) ? item.material : [item.material];
          itemMaterials.forEach((itemMaterial) => itemMaterial.dispose());
        }
      });
      starField.geometry.dispose();
      starField.material.dispose();
      renderer.dispose();
      delete root.dataset.duelLive;
    },
  };
}
