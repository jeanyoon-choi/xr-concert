import { Object3D, Quaternion, Vector3 } from "three";
import { PHONE_FRAME } from "../../surface";
import type { SpaceLayout } from "./layouts";

// Where each phone stands in space. Pure: lengths are phone points (a phone
// is 404 × 858), a phone's own +z is the way its screen faces. Every
// arrangement is centred on the origin, y up, and regular: phones stand in
// whole, level rings.

export type Placement = { readonly position: Vector3; readonly quaternion: Quaternion };

export type Arrangement = {
  readonly places: readonly Placement[];
  /** Where it is looked at from: outside it, or standing inside it looking across. */
  readonly stand: "outside" | "inside";
  /** The radius of the ring the eye stands in when inside. */
  readonly radius: number;
};

const W = PHONE_FRAME.width;
const H = PHONE_FRAME.height;
/** Between neighbours, as a part of a phone's width or height. */
const GAP = 0.16;

const Y = new Vector3(0, 1, 0);
const aboutY = (angle: number) => new Quaternion().setFromAxisAngle(Y, angle);
/** The radius of a ring that holds `count` phones side by side. */
const ringRadius = (count: number) => Math.max(W * 0.9, (count * W * (1 + GAP)) / (Math.PI * 2));

/** `count` shared out by `weights`, every share whole and their sum exact (largest remainders). */
function share(count: number, weights: readonly number[]) {
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  const exact = weights.map((weight) => (count * weight) / total);
  const shares = exact.map(Math.floor);
  const order = exact.map((value, index) => ({ index, rest: value - Math.floor(value) })).sort((a, b) => b.rest - a.rest);
  for (let left = count - shares.reduce((sum, value) => sum + value, 0), at = 0; left > 0; left -= 1, at += 1) shares[order[at]!.index]! += 1;
  return shares;
}

/**
 * Whole, level rings of phones standing upright on a cylinder, one above
 * another, about as wide as it is tall. `facing` 1: every screen faces
 * outward. −1: every screen faces the axis, and the eye stands inside.
 */
function cylinder(count: number, facing: 1 | -1): Arrangement {
  // Inside, fewer and wider rings, so the far wall is whole in view.
  const perRing = Math.max(facing === 1 ? 8 : 12, Math.ceil(Math.sqrt(count * (facing === 1 ? 2.6 : 6))));
  const rings = Math.max(1, Math.ceil(count / perRing));
  const sizes = share(count, Array.from({ length: rings }, () => 1));
  const radius = ringRadius(Math.max(...sizes));
  const pitch = H * (1 + GAP);
  const places: Placement[] = [];
  sizes.forEach((size, ring) => {
    for (let index = 0; index < size; index += 1) {
      const angle = (index / size) * Math.PI * 2;
      places.push({
        position: new Vector3(Math.sin(angle) * radius, ((rings - 1) / 2 - ring) * pitch, Math.cos(angle) * radius),
        quaternion: aboutY(facing === 1 ? angle : angle + Math.PI),
      });
    }
  });
  return { places, stand: facing === 1 ? "outside" : "inside", radius };
}

/**
 * Rings of phones on a sphere, as lines of latitude: the rings are evenly
 * spaced from south to north, and each holds phones in proportion to its
 * length, so the equator has the most and the count falls off evenly towards
 * the poles. Every phone is upright. `facing` 1: every screen faces outward.
 * −1: every screen faces the centre, and the eye stands inside.
 */
function sphere(count: number, facing: 1 | -1): Arrangement {
  const rings = Math.max(1, Math.min(count, Math.round(Math.sqrt(count / 2.4))));
  // Between rings, at most 38°; the whole never past 68° north or south.
  const step = rings === 1 ? 0 : Math.min((38 * Math.PI) / 180, ((136 * Math.PI) / 180) / (rings - 1));
  const latitudes = Array.from({ length: rings }, (_, ring) => ((rings - 1) / 2 - ring) * step);
  const sizes = share(count, latitudes.map(Math.cos));
  // Wide enough for its fullest ring, and tall enough for a phone between two rings.
  const radius = Math.max(...sizes.map((size, ring) => ringRadius(size) / Math.cos(latitudes[ring]!)), step > 0 ? (H * (1 + GAP)) / step : 0);
  const turned = new Object3D();
  const origin = new Vector3();
  const places: Placement[] = [];
  sizes.forEach((size, ring) => {
    const latitude = latitudes[ring]!;
    for (let index = 0; index < size; index += 1) {
      const angle = (index / size) * Math.PI * 2;
      const position = new Vector3(Math.sin(angle) * Math.cos(latitude), Math.sin(latitude), Math.cos(angle) * Math.cos(latitude)).multiplyScalar(radius);
      turned.position.copy(position);
      turned.lookAt(facing === 1 ? position.clone().multiplyScalar(2) : origin);
      places.push({ position, quaternion: turned.quaternion.clone() });
    }
  });
  return { places, stand: facing === 1 ? "outside" : "inside", radius };
}

export const ARRANGEMENTS: Readonly<Record<SpaceLayout, (count: number) => Arrangement>> = {
  cylinder: (count) => cylinder(count, 1),
  "cylinder-in": (count) => cylinder(count, -1),
  sphere: (count) => sphere(count, 1),
  "sphere-in": (count) => sphere(count, -1),
};
