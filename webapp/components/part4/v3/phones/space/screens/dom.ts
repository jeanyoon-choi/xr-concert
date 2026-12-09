import { Camera, Frustum, Matrix4, MeshBasicMaterial, NoBlending, Scene, Sphere, Vector3 } from "three";
import { CSS3DObject, CSS3DRenderer } from "three/examples/jsm/renderers/CSS3DRenderer.js";
import type { Placement } from "../arrange";
import { GLASS_DEPTH } from "../phones";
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

  return {
    glass,
    resize(width, height) {
      renderer.setSize(width, height);
    },
    update(camera: Camera) {
      camera.updateMatrixWorld();
      camera.getWorldPosition(eye);
      picture.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
      screens.forEach((screen, seat) => {
        const facing = toEye.copy(eye).sub(screen.object.position).normalize().dot(screen.normal);
        const awake = (screen.awake ? facing > ASLEEP : facing > AWAKE) && picture.intersectsSphere(screen.bounds);
        if (awake === screen.awake) return;
        screen.awake = awake;
        onAwake(seat, awake);
      });
      renderer.render(scene, camera);
    },
    dispose() {
      scene.clear();
      renderer.domElement.remove();
      glass.dispose();
    },
  };
}
