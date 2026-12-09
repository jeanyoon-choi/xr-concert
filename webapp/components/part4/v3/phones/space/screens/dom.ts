import { Camera, Frustum, Matrix4, MeshBasicMaterial, NoBlending, PerspectiveCamera, Scene, Sphere, Vector3 } from "three";
import { CSS3DObject, CSS3DRenderer } from "three/examples/jsm/renderers/CSS3DRenderer.js";
import type { Placement } from "../arrange";
import { GLASS, GLASS_DEPTH } from "../phones";
import type { ScreenSource } from "./source";

// The screens as the browser's own layers. Each phone's live interface is an
// element that the browser composites on the GPU; this source only moves
// those elements with the scene's camera (three.js's CSS3DRenderer), under
// the WebGL picture. In the picture each glass is a hole: it writes depth and
// clears colour and alpha, so the layer beneath shows exactly where that
// glass is seen, and is covered wherever a case stands before it. Depth
// between a screen and every object is therefore the depth buffer's, not the
// browser's.
//
// Nothing is copied or uploaded per frame, and text is drawn by the browser at
// the size it is seen. A glass facing away is not composited (its back face is
// hidden), but its layer is kept, so it is there, already drawn, the moment
// it turns into view. A phone that cannot be seen — turned well away, or out
// of the picture — is told to sleep (index.tsx stops rendering it) and is
// woken before its glass comes into view, so it has caught up by the time it
// is seen.
//
// A layer is never switched off with `display`: bringing one back means laying
// it out and drawing it again, and for those frames its glass showed black or
// half-drawn as it came round the side (seen 2026-12-08).

/** A glass turned this far from the eye (the cosine of the angle; 0 is edge-on) is put to sleep; it wakes while still turned away. */
const ASLEEP = -0.14;
const AWAKE = -0.07;
/**
 * A layer is drawn at the size it is seen, not at the phone's full size. The
 * browser draws a layer that is only moved (`will-change: transform`) at its
 * own layout size, whatever the camera does to it; twenty-four phones drawn
 * at 390 × 844 points each and shown a third of that size was most of the
 * work at every change, and the frames it missed showed as torn, half-drawn
 * screens (2026-12-09). So each glass is laid out smaller (its inside by CSS
 * zoom) and scaled back up in the scene by as much: the picture is the same, the layer
 * is as many pixels as are seen. The detail follows the nearest phone, in
 * steps, and only when the camera has come or gone by a good part.
 */
const DETAIL_STEP = 0.125;
const DETAIL_LEAST = 0.25;
/** Drawn a little finer than seen, so a small move in does not blur. */
const DETAIL_ROOM = 1.3;

/**
 * Phones woken in one frame, at most. When the camera draws back from one phone every other comes into
 * the picture at once; woken together they all rendered in the same frame, and the move began with a
 * stall.
 */
const WAKES_A_FRAME = 2;

/** A glass counts as in the picture while a sphere this far round its middle touches it: the glass itself, and room to wake in. */
const IN_VIEW = 700;

export function createDomScreens(
  layer: HTMLElement,
  elements: readonly HTMLElement[],
  places: readonly Placement[],
  /** Seat `seat` is seen (true) or turned away (false). */
  onAwake: (seat: number, awake: boolean) => void,
): ScreenSource {
  const renderer = new CSS3DRenderer();
  layer.append(renderer.domElement);
  const scene = new Scene();
  const front = new Vector3(0, 0, 1);
  const screens = elements.map((element, seat) => {
    const place = places[seat]!;
    const object = new CSS3DObject(element);
    const normal = front.clone().applyQuaternion(place.quaternion);
    // On the glass.
    object.position.copy(place.position).addScaledVector(normal, GLASS_DEPTH);
    object.quaternion.copy(place.quaternion);
    scene.add(object);
    return { object, normal, awake: true, bounds: new Sphere(object.position, IN_VIEW) };
  });

  // The hole: no colour, no alpha, depth written.
  const glass = new MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0, blending: NoBlending });
  const eye = new Vector3();
  const toEye = new Vector3();
  const picture = new Frustum();
  const projection = new Matrix4();
  let pictureHeight = 0;
  let detail = 1;
  // How much of every screen but one is there (reveal), and which one that is.
  let others = 1;
  let kept = -1;
  const size = (seat: number) => (seat === kept ? 1 : others) / detail;
  const setDetail = (next: number) => {
    detail = next;
    for (const screen of screens) {
      // The glass (what three.js moves) is sized in real px; only what is inside it is zoomed. Zoom on
      // the moved element itself would scale its own transform too, and put it in the wrong place.
      const glass = screen.object.element as HTMLElement;
      glass.style.width = `${GLASS.width * next}px`;
      glass.style.height = `${GLASS.height * next}px`;
      glass.style.borderRadius = `${GLASS.radius * next}px`;
      (glass.firstElementChild as HTMLElement).style.zoom = String(next);
    }
    screens.forEach((screen, seat) => screen.object.scale.setScalar(Math.max(1e-4, size(seat))));
  };

  return {
    glass,
    reveal(part, keep) {
      others = part;
      kept = keep;
      screens.forEach((screen, seat) => screen.object.scale.setScalar(Math.max(1e-4, size(seat))));
    },
    resize(width, height) {
      renderer.setSize(width, height);
      pictureHeight = height;
    },
    update(camera: Camera) {
      camera.updateMatrixWorld();
      camera.getWorldPosition(eye);
      picture.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      // CSS px per point at the nearest glass.
      const nearest = Math.min(...screens.map((screen) => screen.object.position.distanceTo(eye)));
      const half = Math.tan((((camera as PerspectiveCamera).fov ?? 30) / 2) * (Math.PI / 180));
      const seen = pictureHeight / 2 / (half * Math.max(1, nearest));
      const wanted = Math.min(1, Math.max(DETAIL_LEAST, Math.ceil((seen * DETAIL_ROOM) / DETAIL_STEP) * DETAIL_STEP));
      // Finer at once; coarser only when it has gone a step and more away. Never while the others are
      // growing in or going (a journey of the camera): changing the detail lays every phone out again,
      // and done at each step of the way it made the journey stutter. It is done once, on arrival.
      const travelling = others > 0 && others < 1;
      if (!travelling && (wanted > detail || wanted < detail - DETAIL_STEP)) setDetail(wanted);
      let woken = 0;
      let waiting = false;
      screens.forEach((screen, seat) => {
        const facing = toEye.copy(eye).sub(screen.object.position).normalize().dot(screen.normal);
        const awake = (screen.awake ? facing > ASLEEP : facing > AWAKE) && picture.intersectsSphere(screen.bounds);
        if (awake === screen.awake) return;
        if (awake && (woken += 1) > WAKES_A_FRAME) {
          waiting = true;
          return;
        }
        screen.awake = awake;
        onAwake(seat, awake);
      });
      renderer.render(scene, camera);
      return waiting;
    },
    dispose() {
      scene.clear();
      renderer.domElement.remove();
      glass.dispose();
    },
  };
}
