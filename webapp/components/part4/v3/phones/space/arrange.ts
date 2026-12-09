import { Object3D, Quaternion, Vector3 } from "three";
import { PHONE_FRAME } from "../../surface";
import { phoneCount, type Formation } from "../formation";
import type { SpaceLayout } from "./layouts";

// Where each phone stands in space. Pure: lengths are phone points (a phone
// is 404 × 858), a phone's own +z is the way its screen faces. Every
// arrangement is centred on the origin, y up, and regular: phones stand in
// whole, level rings, as many rings of as many phones as the formation says
// (formation.ts).

export type Placement = { readonly position: Vector3; readonly quaternion: Quaternion };

export type Arrangement = {
  readonly places: readonly Placement[];
  /** Where it is looked at from: outside it, or standing inside it looking across. */
  readonly stand: "outside" | "inside";
  /** The radius of the ring the eye stands in when inside. */
  readonly radius: number;
  /** One phone alone is looked at from straight before it; more, from a little above and to the side. */
  readonly view: "front" | "angle";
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
 * another. `facing` 1: every screen faces outward. −1: every screen faces
 * the axis, and the eye stands inside.
 */
function cylinder({ rows, around }: Formation, facing: 1 | -1): Arrangement {
  const radius = around === 1 ? 0 : ringRadius(around);
  const pitch = H * (1 + GAP);
  const places: Placement[] = [];
  for (let ring = 0; ring < rows; ring += 1) {
    for (let index = 0; index < around; index += 1) {
      const angle = (index / around) * Math.PI * 2;
      places.push({
        position: new Vector3(Math.sin(angle) * radius, ((rows - 1) / 2 - ring) * pitch, Math.cos(angle) * radius),
        quaternion: aboutY(facing === 1 ? angle : angle + Math.PI),
      });
    }
  }
  return { places, stand: facing === 1 ? "outside" : "inside", radius, view: places.length === 1 ? "front" : "angle" };
}

/**
 * Rings of phones on a sphere, as lines of latitude: the rings are evenly
 * spaced from south to north, and each holds phones in proportion to its
 * length, so the equator has the most and the count falls off evenly towards
 * the poles; the formation gives the rings and the whole count. Every phone is upright. `facing` 1: every screen faces outward.
 * −1: every screen faces the centre, and the eye stands inside.
 */
function sphere(formation: Formation, facing: 1 | -1): Arrangement {
  const count = phoneCount(formation);
  const rings = formation.rows;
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
  return { places, stand: facing === 1 ? "outside" : "inside", radius, view: places.length === 1 ? "front" : "angle" };
}

export const ARRANGEMENTS: Readonly<Record<SpaceLayout, (formation: Formation) => Arrangement>> = {
  cylinder: (formation) => cylinder(formation, 1),
  "cylinder-in": (formation) => cylinder(formation, -1),
  sphere: (formation) => sphere(formation, 1),
  "sphere-in": (formation) => sphere(formation, -1),
};
