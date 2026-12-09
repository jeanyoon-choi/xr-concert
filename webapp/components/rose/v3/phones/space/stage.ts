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
/** Room left round a flat arrangement seen from the front, as a part of its size. */
const FRONT_MARGIN = 1.04;
/** The whole arrangement is framed a little inside its own edges: closer in, its ends running off the picture. */
const WHOLE_FIT = 0.72;
/**
 * A bowed wall (an arc of a cylinder) is framed by where its phones' corners really fall in the picture, since
 * its middle stands nearer the eye than its ends: the whole of it takes this much of the picture's width and
 * height at most.
 */
const BOWED_FIT = { width: 0.97, height: 0.92 } as const;
/** How long the camera takes from one view to another. */
const TRAVEL_MS = 600;
/** How far the room is turned about y (radians); see where it is set. */
const ROOM_TURN = Math.PI * 0.5;

export type Stage = {
  /** One phone, the nearest, fills the picture (true), or the whole arrangement does; the camera travels there. */
  look(focus: boolean): void;
  /** The picture's size in CSS px, and device px per CSS px. */
  resize(width: number, height: number, pixelRatio: number): void;
  dispose(): void;
};

export function startStage(canvas: HTMLCanvasElement, arrangement: Arrangement, screens: ScreenSource, focused: boolean): Stage {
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
  // Half its width, height and depth, phones included.
  const extent = new Vector3();
  for (const place of arrangement.places) extent.max(new Vector3().subVectors(place.position, middle).set(Math.abs(place.position.x - middle.x), Math.abs(place.position.y - middle.y), Math.abs(place.position.z - middle.z)));
  extent.add(new Vector3(PHONE_FRAME.width / 2, PHONE_FRAME.height / 2, 0));
  // Every phone's four corners, from the middle; and whether the wall bows (its phones at more than one depth).
  const corners = arrangement.places.flatMap((place) =>
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, y]) => new Vector3((x! * PHONE_FRAME.width) / 2, (y! * PHONE_FRAME.height) / 2, 0).applyQuaternion(place.quaternion).add(place.position).sub(middle)),
  );
  const bows = extent.z > 1;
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
  controls.minDistance = inside ? arrangement.radius * 0.05 : Math.min(reach * 0.6, PHONE_FRAME.height);
  controls.maxDistance = inside ? arrangement.radius * 0.9 : reach * 12;

  // The opening view is always from straight before it, level, never from a slant (user, 2026-12-09), far
  // enough to hold the whole of it. Inside: standing by one wall, looking straight across.
  const from = new Vector3(0, 0, 1);
  // The nearest phone to the opening view: the one a focus fills the picture with.
  const nearestSeat = () => arrangement.places.indexOf(nearest);
  // While one phone is in focus it is the only one there; the others grow in as the camera draws back
  // and are gone again as it closes in.
  const reveal = (part: number) => {
    phones.reveal(part, nearestSeat());
    screens.reveal(part, nearestSeat());
  };
  const nearest = arrangement.places.reduce((best, place) => (place.position.z - Math.abs(place.position.x) * 0.01 - Math.abs(place.position.y) * 0.01 > best.position.z - Math.abs(best.position.x) * 0.01 - Math.abs(best.position.y) * 0.01 ? place : best));
  const viewOf = (focus: boolean) => {
    const half = (fov / 2) * (Math.PI / 180);
    if (focus) {
      // From straight before that phone, its own width and height filling the picture.
      const normal = new Vector3(0, 0, 1).applyQuaternion(nearest.quaternion);
      const distance = Math.max(PHONE_FRAME.height / 2 / Math.tan(half), PHONE_FRAME.width / 2 / (Math.tan(half) * camera.aspect)) * FRONT_MARGIN;
      return { position: nearest.position.clone().addScaledVector(normal, distance), target: nearest.position.clone() };
    }
    const narrow = Math.atan(Math.tan(half) * Math.min(1, camera.aspect));
    // From the front, the arrangement's own width and height fill the picture, a thin margin round them.
    const flat = Math.max(extent.y / Math.tan(half), extent.x / (Math.tan(half) * camera.aspect)) * WHOLE_FIT + extent.z;
    // Bowed: the nearest distance from which every corner is inside its share of the picture.
    const bowed = corners.reduce((most, corner) => Math.max(most, corner.z + Math.abs(corner.y) / (Math.tan(half) * BOWED_FIT.height), corner.z + Math.abs(corner.x) / (Math.tan(half) * camera.aspect * BOWED_FIT.width)), 0);
    const distance = inside ? arrangement.radius * 0.72 : arrangement.view === "front" ? (bows ? bowed : flat) : (reach * 0.96) / Math.sin(narrow);
    return { position: from.clone().multiplyScalar(distance).add(middle), target: middle.clone() };
  };
  let focus = focused;
  // A journey of the camera from one view to another, eased; null when it is at rest or in the visitor's hand.
  let journey: { from: { position: Vector3; target: Vector3 }; to: { position: Vector3; target: Vector3 }; start: number } | null = null;
  const frameIt = () => {
    const view = viewOf(focus);
    camera.position.copy(view.position);
    controls.target.copy(view.target);
  };

  let framed = false;
  let stale = true;
  let frame = 0;
  const loop = () => {
    frame = requestAnimationFrame(loop);
    if (journey) {
      const along = Math.min(1, (performance.now() - journey.start) / TRAVEL_MS);
      const eased = along < 0.5 ? 4 * along ** 3 : 1 - (-2 * along + 2) ** 3 / 2;
      camera.position.lerpVectors(journey.from.position, journey.to.position, eased);
      controls.target.lerpVectors(journey.from.target, journey.to.target, eased);
      reveal(focus ? 1 - eased : eased);
      if (along >= 1) journey = null;
      stale = true;
    }
    // True while the camera is moving: by hand, or settling after.
    const moved = controls.update();
    if (!moved && !stale) return;
    hug();
    // The screens may want the next frame too (phones still to wake).
    stale = screens.update(camera);
    renderer.render(scene, camera);
  };
  frame = requestAnimationFrame(loop);

  return {
    look(next) {
      if (next === focus) return;
      focus = next;
      if (!framed) return;
      journey = { from: { position: camera.position.clone(), target: controls.target.clone() }, to: viewOf(next), start: performance.now() };
    },
    resize(width, height, pixelRatio) {
      if (width <= 0 || height <= 0) return;
      renderer.setPixelRatio(Math.min(2, pixelRatio));
      renderer.setSize(width, height, false);
      screens.resize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      // The opening view only: after that the view is the visitor's.
      if (!framed) {
        frameIt();
        reveal(focus ? 0 : 1);
      }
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
