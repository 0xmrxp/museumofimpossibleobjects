// Three.js scene for the Penrose Staircase exhibit.
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export interface PenroseSceneController {
  setRunning: (running: boolean) => void;
  setSpeed: (speed: number) => void;
  setReveal: (reveal: boolean) => void;
  resetWalker: () => void;
  resetCamera: () => void;
  dispose: () => void;
}

const STEPS_PER_FLIGHT = 8;
const LOOP_SECONDS = 28;
const COLORS = {
  canvas: 0xeef2ff,
  floor: 0xe9e9e9,
  step: 0xd9d9d9,
  stepEdge: 0x111111,
  support: 0x8f8f8f,
  accent: 0x0000ff,
  walker: 0x111111,
  walkerAccent: 0x0000ff,
};

// Corner heights rise on every flight. The final corner intentionally cannot
// connect back to the first corner in ordinary three dimensional space.
const CORNERS = [
  new THREE.Vector3(-2.5, 0.35, 2),
  new THREE.Vector3(2.5, 1.55, 2),
  new THREE.Vector3(2.5, 2.75, -2),
  new THREE.Vector3(-2.5, 3.95, -2),
  new THREE.Vector3(-2.5, 5.15, 2),
];

const boxMaterials = new Map<number, THREE.MeshBasicMaterial>();

// Reuse materials by color so the many stair parts stay light on the GPU.
function getBoxMaterial(color: number): THREE.MeshBasicMaterial {
  const existingMaterial = boxMaterials.get(color);
  if (existingMaterial) {
    return existingMaterial;
  }

  const material = new THREE.MeshBasicMaterial({ color });
  boxMaterials.set(color, material);
  return material;
}

// Create a box for steps supports and architectural details.
function createBox(
  width: number,
  height: number,
  depth: number,
  color: number,
): THREE.Mesh {
  const geometry = new THREE.BoxGeometry(width, height, depth);
  const mesh = new THREE.Mesh(geometry, getBoxMaterial(color));
  mesh.receiveShadow = true;
  return mesh;
}

// Create a beam between two points for stair stringers and reveal guides.
function createBeam(
  start: THREE.Vector3,
  end: THREE.Vector3,
  thickness: number,
  color: number,
): THREE.Mesh {
  const direction = new THREE.Vector3().subVectors(end, start);
  const length = direction.length();
  const beam = createBox(thickness, length, thickness, color);
  beam.position.copy(start).add(end).multiplyScalar(0.5);
  beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  return beam;
}

// Build one rising flight from repeated parametric steps.
function createFlight(start: THREE.Vector3, end: THREE.Vector3): THREE.Group {
  const flight = new THREE.Group();
  const heading = Math.atan2(end.x - start.x, end.z - start.z);

  for (let index = 0; index < STEPS_PER_FLIGHT; index += 1) {
    const progress = (index + 0.5) / STEPS_PER_FLIGHT;
    const position = new THREE.Vector3().lerpVectors(start, end, progress);
    const step = createBox(1.05, 0.18, 0.66, COLORS.step);
    step.position.copy(position);
    step.rotation.y = heading;
    flight.add(step);

    const edge = createBox(1.07, 0.045, 0.08, COLORS.stepEdge);
    edge.position.copy(position);
    edge.position.y += 0.105;
    edge.rotation.y = heading;
    edge.translateZ(0.29);
    flight.add(edge);
  }

  const leftOffset = new THREE.Vector3(
    Math.cos(heading) * 0.58,
    -0.18,
    -Math.sin(heading) * 0.58,
  );
  const rightOffset = leftOffset.clone().multiplyScalar(-1);
  flight.add(
    createBeam(
      start.clone().add(leftOffset),
      end.clone().add(leftOffset),
      0.12,
      COLORS.support,
    ),
  );
  flight.add(
    createBeam(
      start.clone().add(rightOffset),
      end.clone().add(rightOffset),
      0.12,
      COLORS.support,
    ),
  );

  return flight;
}

// Build a simple original walker whose legs make the loop easy to follow.
function createWalker(): {
  group: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
} {
  const group = new THREE.Group();

  const bodyGeometry = new THREE.CylinderGeometry(0.19, 0.22, 0.62, 24);
  const bodyMaterial = new THREE.MeshBasicMaterial({
    color: COLORS.walker,
  });
  const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
  body.position.y = 0.72;
  body.castShadow = true;
  group.add(body);

  const headGeometry = new THREE.SphereGeometry(0.19, 28, 20);
  const headMaterial = new THREE.MeshBasicMaterial({
    color: COLORS.walkerAccent,
  });
  const head = new THREE.Mesh(headGeometry, headMaterial);
  head.position.y = 1.22;
  head.castShadow = true;
  group.add(head);

  const leftLeg = createBox(0.11, 0.48, 0.11, COLORS.walker);
  leftLeg.geometry.translate(0, -0.24, 0);
  leftLeg.position.set(-0.12, 0.48, 0);
  group.add(leftLeg);

  const rightLeg = createBox(0.11, 0.48, 0.11, COLORS.walker);
  rightLeg.geometry.translate(0, -0.24, 0);
  rightLeg.position.set(0.12, 0.48, 0);
  group.add(rightLeg);

  return { group, leftLeg, rightLeg };
}

// Create the complete interactive scene and return a small control surface.
export function createPenroseStaircaseScene(
  container: HTMLDivElement,
): PenroseSceneController {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(COLORS.canvas);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  const homeCameraPosition = new THREE.Vector3(7.6, 6.4, 8.8);
  const revealCameraPosition = new THREE.Vector3(12.5, 13.5, 4.5);
  const cameraTarget = new THREE.Vector3(0, 2.35, 0);
  camera.position.copy(homeCameraPosition);
  camera.lookAt(cameraTarget);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.shadowMap.enabled = false;
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(cameraTarget);
  controls.enableDamping = false;
  controls.dampingFactor = 0.06;
  controls.minDistance = 5;
  controls.maxDistance = 22;
  controls.maxPolarAngle = Math.PI * 0.58;

  scene.add(new THREE.HemisphereLight(0xffffff, 0xd8d8d8, 2.5));

  const keyLight = new THREE.DirectionalLight(0xffffff, 3.4);
  keyLight.position.set(5, 9, 6);
  keyLight.castShadow = false;
  scene.add(keyLight);

  const accentLight = new THREE.PointLight(COLORS.accent, 8, 9);
  accentLight.position.set(-3.5, 6, 3.5);
  scene.add(accentLight);

  const plinth = createBox(7.4, 0.22, 6.2, COLORS.floor);
  plinth.position.y = -0.11;
  scene.add(plinth);

  for (let index = -3; index <= 3; index += 1) {
    const floorLine = createBox(7, 0.018, 0.025, 0xd4d4d4);
    floorLine.position.set(0, 0.012, index);
    scene.add(floorLine);
  }

  for (let index = 0; index < CORNERS.length - 1; index += 1) {
    scene.add(createFlight(CORNERS[index], CORNERS[index + 1]));
  }

  // Corner supports make the structure read as a physical museum model.
  for (const corner of CORNERS.slice(1, -1)) {
    const support = createBox(0.28, corner.y, 0.28, COLORS.support);
    support.position.set(corner.x, corner.y / 2, corner.z);
    scene.add(support);
  }

  // This tall corner column hides the height discontinuity from the opening
  // viewpoint. Reveal mode makes it transparent and marks the real gap.
  const maskingColumnMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.8,
    transparent: true,
    opacity: 1,
  });
  const maskingColumn = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 5.5, 0.72),
    maskingColumnMaterial,
  );
  maskingColumn.position.set(CORNERS[0].x, 2.75, CORNERS[0].z);
  maskingColumn.castShadow = true;
  maskingColumn.receiveShadow = true;
  scene.add(maskingColumn);

  const revealGroup = new THREE.Group();
  revealGroup.visible = false;
  scene.add(revealGroup);

  const gapGuide = createBeam(
    CORNERS[0],
    CORNERS[CORNERS.length - 1],
    0.055,
    COLORS.accent,
  );
  revealGroup.add(gapGuide);

  for (const point of [CORNERS[0], CORNERS[CORNERS.length - 1]]) {
    const ringGeometry = new THREE.SphereGeometry(0.22, 28, 20);
    const ringMaterial = new THREE.MeshBasicMaterial({
      color: COLORS.accent,
    });
    const ring = new THREE.Mesh(ringGeometry, ringMaterial);
    ring.position.copy(point);
    revealGroup.add(ring);
  }

  const walker = createWalker();
  scene.add(walker.group);

  let running = true;
  let speed = 1;
  let reveal = false;
  let progress = 0.08;
  let previousTime = performance.now();
  let animationFrame = 0;
  let cameraTransitionFrames = 0;

  // Keep the canvas matched to its responsive museum panel.
  const resize = () => {
    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  };

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  resize();

  // Place the walker on the rising path and orient it toward the next corner.
  const updateWalker = (time: number) => {
    const scaledProgress = progress * (CORNERS.length - 1);
    const segmentIndex = Math.min(Math.floor(scaledProgress), CORNERS.length - 2);
    const segmentProgress = scaledProgress - segmentIndex;
    const start = CORNERS[segmentIndex];
    const end = CORNERS[segmentIndex + 1];
    const position = new THREE.Vector3().lerpVectors(start, end, segmentProgress);

    walker.group.position.copy(position);
    walker.group.position.y += 0.12 + Math.abs(Math.sin(time * 0.006)) * 0.035;
    walker.group.rotation.y = Math.atan2(end.x - start.x, end.z - start.z);

    const legSwing = running ? Math.sin(time * 0.008 * speed) * 0.55 : 0;
    walker.leftLeg.rotation.x = legSwing;
    walker.rightLeg.rotation.x = -legSwing;
  };

  // Advance the walker with a clamped frame step for stable motion.
  const animate = (time: number) => {
    const deltaSeconds = Math.min((time - previousTime) / 1000, 0.033);
    previousTime = time;

    if (running) {
      progress = (progress + (deltaSeconds * speed) / LOOP_SECONDS) % 1;
    }

    updateWalker(time);

    if (cameraTransitionFrames > 0) {
      camera.position.copy(reveal ? revealCameraPosition : homeCameraPosition);
      controls.target.copy(cameraTarget);
      cameraTransitionFrames -= 1;
    }
    controls.update();
    renderer.render(scene, camera);
    animationFrame = window.requestAnimationFrame(animate);
  };

  updateWalker(performance.now());
  controls.update();
  camera.lookAt(cameraTarget);
  renderer.render(scene, camera);
  animationFrame = window.requestAnimationFrame(animate);

  return {
    setRunning(nextRunning: boolean) {
      running = nextRunning;
    },
    setSpeed(nextSpeed: number) {
      speed = nextSpeed;
    },
    setReveal(nextReveal: boolean) {
      reveal = nextReveal;
      camera.position.copy(nextReveal ? revealCameraPosition : homeCameraPosition);
      controls.target.copy(cameraTarget);
      controls.update();
      cameraTransitionFrames = 90;
      revealGroup.visible = nextReveal;
      maskingColumnMaterial.opacity = nextReveal ? 0.16 : 1;
      maskingColumnMaterial.color.setHex(nextReveal ? COLORS.accent : 0xffffff);
    },
    resetWalker() {
      progress = 0.08;
    },
    resetCamera() {
      reveal = false;
      revealGroup.visible = false;
      maskingColumnMaterial.opacity = 1;
      maskingColumnMaterial.color.setHex(0xffffff);
      camera.position.copy(homeCameraPosition);
      controls.target.copy(cameraTarget);
      controls.update();
      cameraTransitionFrames = 90;
    },
    dispose() {
      window.cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      controls.dispose();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material)
            ? object.material
            : [object.material];
          for (const material of materials) {
            if (
              !boxMaterials.has((material as THREE.MeshBasicMaterial).color.getHex())
            ) {
              material.dispose();
            }
          }
        }
      });
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
