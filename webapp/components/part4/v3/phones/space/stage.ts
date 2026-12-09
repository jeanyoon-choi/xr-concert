import { PerspectiveCamera, PMREMGenerator, Scene, SRGBColorSpace, Vector3, WebGLRenderer } from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { PHONE_FRAME } from "../../surface";
import type { Arrangement } from "./arrange";
import { createPhones } from "./phones";
import type { ScreenSource } from "./screens/source";

// The scene: the phones as objects, standing where the arrangement puts
// them, in a soft room that only their metal and glass mirror. The mouse is
// three's OrbitControls: drag to look round, wheel to move in and out. The
// camera never moves by itself.
//
// A frame is drawn only when the camera has moved or the picture's size has
// changed; a still view costs nothing.

/** A long lens from outside; a wide one standing inside. */
const FOV = { outside: 30, inside: 62 } as const;
const FIELD = 0x050505;
/** How far the room is turned about y (radians); see where it is set. */
const ROOM_TURN = Math.PI * 0.5;

export type Stage = {
  /** The picture's size in CSS px, and device px per CSS px. */
  resize(width: number, height: number, pixelRatio: number): void;
  dispose(): void;
};

export function startStage(canvas: HTMLCanvasElement, arrangement: Arrangement, screens: ScreenSource): Stage {
  // Transparent where a glass is: the screens' own layers lie under the picture (screens/dom.ts).
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.setClearColor(FIELD, 1);

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  // The room is turned so that none of its lamps stands behind the opening view: a glass seen from straight
  // before it mirrors a dark wall, not a lamp.
  scene.environmentRotation.y = ROOM_TURN;
  const phones = createPhones(arrangement.places, screens.glass);
  scene.add(phones.group);

  // The sphere that holds every phone, round their own middle, to frame it. Standing inside, the middle is the axis.
  const middle = new Vector3();
  if (arrangement.stand === "outside") {
    for (const place of arrangement.places) middle.add(place.position);
    middle.divideScalar(arrangement.places.length);
  }
  const reach = Math.max(...arrangement.places.map((place) => place.position.distanceTo(middle))) + Math.hypot(PHONE_FRAME.width, PHONE_FRAME.height) / 2;
  const inside = arrangement.stand === "inside";
  const fov = FOV[arrangement.stand];
  const camera = new PerspectiveCamera(fov, 1, reach * 0.05, reach * 40);
  // The depth range hugs the phones wherever the camera is, so depth stays fine enough for a phone's front layers.
  const hug = () => {
    const distance = camera.position.distanceTo(middle);
    camera.near = Math.max(reach * 0.02, distance - reach * 1.05);
    camera.far = distance + reach * 1.05;
    camera.updateProjectionMatrix();
  };
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.minDistance = inside ? arrangement.radius * 0.05 : reach * 0.6;
  controls.maxDistance = inside ? arrangement.radius * 0.9 : reach * 12;

  // The opening view. Outside: from before it and a little above and to the side (one phone alone: from
  // straight before it), far enough to hold the whole of it. Inside: standing by one wall, looking across.
  const from = arrangement.view === "front" ? new Vector3(0, 0, 1) : new Vector3(0.28, inside ? 0 : 0.16, 1).normalize();
  const frameIt = () => {
    const half = (fov / 2) * (Math.PI / 180);
    const narrow = Math.atan(Math.tan(half) * Math.min(1, camera.aspect));
    camera.position.copy(from).multiplyScalar(inside ? arrangement.radius * 0.72 : (reach * 0.96) / Math.sin(narrow)).add(middle);
    controls.target.copy(middle);
  };

  let framed = false;
  let stale = true;
  let frame = 0;
  const loop = () => {
    frame = requestAnimationFrame(loop);
    // True while the camera is moving: by hand, or settling after.
    const moved = controls.update();
    if (!moved && !stale) return;
    stale = false;
    hug();
    screens.update(camera);
    renderer.render(scene, camera);
  };
  frame = requestAnimationFrame(loop);

  return {
    resize(width, height, pixelRatio) {
      if (width <= 0 || height <= 0) return;
      renderer.setPixelRatio(Math.min(2, pixelRatio));
      renderer.setSize(width, height, false);
      screens.resize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      // The opening view only: after that the view is the visitor's.
      if (!framed) frameIt();
      framed = true;
      stale = true;
    },
    dispose() {
      cancelAnimationFrame(frame);
      controls.dispose();
      phones.dispose();
      environment.dispose();
      pmrem.dispose();
      room.dispose();
      renderer.dispose();
      // The canvas goes with the scene (index.tsx); its context is given back at once, not when collected.
      renderer.forceContextLoss();
    },
  };
}
