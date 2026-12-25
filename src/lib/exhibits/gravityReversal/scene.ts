// Three.js scene for the Gravity Reversal Room exhibit.
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export interface GravitySceneController {
  setGravity: (gravity: number) => void;
  setReveal: (reveal: boolean) => void;
  dropBall: () => void;
  resetCamera: () => void;
  dispose: () => void;
}

const ROOM_WIDTH = 7;
const ROOM_HEIGHT = 4.6;
const ROOM_DEPTH = 5;
const BALL_RADIUS = 0.28;
const PHYSICS_SCALE = 0.55;
const BOUNCE_RESTITUTION = 0.72;

const COLORS = {
  canvas: 0xf7f7f7,
  wall: 0xffffff,
  floor: 0xe8e8e8,
  ceiling: 0xf2f2f2,
  ink: 0x111111,
  muted: 0x8a8a8a,
  accent: 0x0000ff,
  wood: 0xb77945,
  woodDark: 0x7c4a28,
  rug: 0xdfe6ff,
};

// Create a box mesh with shadows enabled for the room and furniture geometry.
function createBox(
  width: number,
  height: number,
  depth: number,
  color: number,
): THREE.Mesh {
  const geometry = new THREE.BoxGeometry(width, height, depth);
  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.82,
    metalness: 0.02,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// Build an original parametric wooden chair from simple reusable parts.
function createChair(): THREE.Group {
  const chair = new THREE.Group();

  const seat = createBox(1.15, 0.12, 1.05, COLORS.wood);
  seat.position.y = 0;
  chair.add(seat);

  const back = createBox(1.15, 1.25, 0.1, COLORS.wood);
  back.position.set(0, 0.68, -0.48);
  chair.add(back);

  const backSlat = createBox(0.92, 0.16, 0.06, COLORS.woodDark);
  backSlat.position.set(0, 0.82, -0.41);
  chair.add(backSlat);

  const legPositions: Array<[number, number]> = [
    [-0.48, -0.42],
    [0.48, -0.42],
    [-0.48, 0.42],
    [0.48, 0.42],
  ];

  for (const [x, z] of legPositions) {
    const leg = createBox(0.1, 0.95, 0.1, COLORS.woodDark);
    leg.position.set(x, -0.52, z);
    chair.add(leg);
  }

  return chair;
}

// Build the bright museum room that frames the impossible chair.
function createRoom(scene: THREE.Scene): void {
  const floor = createBox(ROOM_WIDTH, 0.12, ROOM_DEPTH, COLORS.floor);
  floor.position.y = -0.06;
  scene.add(floor);

  const ceiling = createBox(ROOM_WIDTH, 0.12, ROOM_DEPTH, COLORS.ceiling);
  ceiling.position.y = ROOM_HEIGHT + 0.06;
  scene.add(ceiling);

  const backWall = createBox(ROOM_WIDTH, ROOM_HEIGHT, 0.12, COLORS.wall);
  backWall.position.set(0, ROOM_HEIGHT / 2, -ROOM_DEPTH / 2);
  scene.add(backWall);

  const leftWall = createBox(0.12, ROOM_HEIGHT, ROOM_DEPTH, COLORS.wall);
  leftWall.position.set(-ROOM_WIDTH / 2, ROOM_HEIGHT / 2, 0);
  scene.add(leftWall);

  const rug = createBox(3.4, 0.035, 2.2, COLORS.rug);
  rug.position.set(-0.7, 0.025, 0.25);
  scene.add(rug);

  const windowFrame = createBox(1.7, 2.1, 0.08, COLORS.ink);
  windowFrame.position.set(2.15, 2.75, -ROOM_DEPTH / 2 + 0.1);
  scene.add(windowFrame);

  const windowGlass = createBox(1.48, 1.88, 0.04, 0xdce8ff);
  windowGlass.position.set(2.15, 2.75, -ROOM_DEPTH / 2 + 0.16);
  scene.add(windowGlass);

  const pictureFrame = createBox(1.25, 0.9, 0.07, COLORS.ink);
  pictureFrame.position.set(-2.35, 3.05, -ROOM_DEPTH / 2 + 0.1);
  scene.add(pictureFrame);

  const picture = createBox(1.05, 0.7, 0.04, COLORS.accent);
  picture.position.set(-2.35, 3.05, -ROOM_DEPTH / 2 + 0.16);
  scene.add(picture);

  const floorLine = createBox(ROOM_WIDTH, 0.035, 0.035, COLORS.accent);
  floorLine.position.set(0, 0.04, ROOM_DEPTH / 2 - 0.08);
  scene.add(floorLine);
}

// Create the complete interactive scene and return a small control surface.
export function createGravityReversalScene(
  container: HTMLDivElement,
): GravitySceneController {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(COLORS.canvas);
  scene.fog = new THREE.Fog(COLORS.canvas, 11, 20);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  const homeCameraPosition = new THREE.Vector3(5.9, 3.25, 7.4);
  const revealCameraPosition = new THREE.Vector3(7.4, 4.9, 5.6);
  const cameraTarget = new THREE.Vector3(-0.25, 2.25, 0);
  camera.position.copy(homeCameraPosition);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(cameraTarget);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.minDistance = 4.5;
  controls.maxDistance = 13;
  controls.maxPolarAngle = Math.PI * 0.58;

  const hemisphereLight = new THREE.HemisphereLight(0xffffff, 0xd8d8d8, 2.4);
  scene.add(hemisphereLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 3.2);
  keyLight.position.set(4.5, 7, 5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  scene.add(keyLight);

  const accentLight = new THREE.PointLight(COLORS.accent, 7, 7);
  accentLight.position.set(2.4, 3.8, 2.2);
  scene.add(accentLight);

  createRoom(scene);

  const chair = createChair();
  chair.position.set(-1.15, 3.58, 0.1);
  chair.rotation.z = Math.PI;
  scene.add(chair);

  const ballGeometry = new THREE.SphereGeometry(BALL_RADIUS, 40, 28);
  const ballMaterial = new THREE.MeshStandardMaterial({
    color: COLORS.accent,
    roughness: 0.28,
    metalness: 0.05,
  });
  const ball = new THREE.Mesh(ballGeometry, ballMaterial);
  ball.castShadow = true;
  ball.receiveShadow = true;
  ball.position.set(1.25, 2.25, 0.35);
  scene.add(ball);

  const supportMaterial = new THREE.MeshStandardMaterial({
    color: COLORS.accent,
    roughness: 0.35,
    metalness: 0.1,
    transparent: true,
    opacity: 0.9,
  });
  const supportGeometry = new THREE.CylinderGeometry(0.035, 0.035, 1, 16);
  const supports = [-0.42, 0.42].map((offset) => {
    const support = new THREE.Mesh(supportGeometry, supportMaterial);
    support.position.x = chair.position.x + offset;
    support.visible = false;
    scene.add(support);
    return support;
  });

  let gravity = -9.8;
  let reveal = false;
  let ballVelocityY = 0;
  let previousTime = performance.now();
  let animationFrame = 0;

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

  // Move the hidden supports with the chair when reveal mode is active.
  const updateSupports = () => {
    const supportTop = ROOM_HEIGHT;
    const supportBottom = chair.position.y + 0.55;
    const length = Math.max(supportTop - supportBottom, 0.1);

    for (const support of supports) {
      support.scale.y = length;
      support.position.y = supportBottom + length / 2;
      support.position.z = chair.position.z;
    }
  };

  // Advance the ball and chair using a clamped frame step for stable motion.
  const animate = (time: number) => {
    const deltaSeconds = Math.min((time - previousTime) / 1000, 0.033);
    previousTime = time;

    const accelerationY = -gravity * PHYSICS_SCALE;
    ballVelocityY += accelerationY * deltaSeconds;
    ball.position.y += ballVelocityY * deltaSeconds;
    ball.rotation.z -= deltaSeconds * 1.4;

    const floorLimit = BALL_RADIUS;
    const ceilingLimit = ROOM_HEIGHT - BALL_RADIUS;

    if (ball.position.y < floorLimit) {
      ball.position.y = floorLimit;
      ballVelocityY = Math.abs(ballVelocityY) * BOUNCE_RESTITUTION;
    }

    if (ball.position.y > ceilingLimit) {
      ball.position.y = ceilingLimit;
      ballVelocityY = -Math.abs(ballVelocityY) * BOUNCE_RESTITUTION;
    }

    const chairTargetY = gravity < -0.5 ? 3.58 : gravity > 0.5 ? 1.02 : 2.3;
    const chairTargetRotation =
      gravity < -0.5 ? Math.PI : gravity > 0.5 ? 0 : Math.PI / 2;
    const chairBlend = 1 - Math.exp(-deltaSeconds * 3.2);
    chair.position.y += (chairTargetY - chair.position.y) * chairBlend;
    chair.rotation.z += (chairTargetRotation - chair.rotation.z) * chairBlend;

    if (Math.abs(gravity) <= 0.5) {
      chair.rotation.y += deltaSeconds * 0.35;
    } else {
      chair.rotation.y += (0 - chair.rotation.y) * chairBlend;
    }

    updateSupports();

    const desiredCameraPosition = reveal ? revealCameraPosition : homeCameraPosition;
    camera.position.lerp(desiredCameraPosition, deltaSeconds * 1.6);
    controls.update();
    renderer.render(scene, camera);
    animationFrame = window.requestAnimationFrame(animate);
  };

  animationFrame = window.requestAnimationFrame(animate);

  return {
    setGravity(nextGravity: number) {
      gravity = nextGravity;
    },
    setReveal(nextReveal: boolean) {
      reveal = nextReveal;
      for (const support of supports) {
        support.visible = nextReveal;
      }
    },
    dropBall() {
      ball.position.set(1.25, 2.25, 0.35);
      ballVelocityY = 0;
    },
    resetCamera() {
      reveal = false;
      for (const support of supports) {
        support.visible = false;
      }
      camera.position.copy(homeCameraPosition);
      controls.target.copy(cameraTarget);
      controls.update();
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
            material.dispose();
          }
        }
      });
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
