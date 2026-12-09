import {
  BufferAttribute,
  BufferGeometry,
  CustomBlending,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  Material,
  Matrix4,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  OneFactor,
  Shape,
  ShapeGeometry,
  Vector3,
  ZeroFactor,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { PHONE_FRAME } from "../../surface";
import type { Placement } from "./arrange";

// The phones as objects: a metal case with the lenses' plate on its back, a
// black face, the glass, and the cover glass over it. The construction is
// experiments-jyc goldfishes pc/3d-mobiles' (mobile/mobile.ts: the rounded
// slab, the bevelled extrusion, the additive cover glass, instancing, and
// /2's drawing order for the front's layers), re-measured to this phone: 404 × 858
// points, glass 390 × 844 with 55-point corners.
//
// Every part is one InstancedMesh, so any number of phones is five draws.
// What the glass shows is not decided here: its material comes from the
// screen source (screens/source.ts).
//
// Phone space: x across, y up its length, +z out of the screen, in points.

const W = PHONE_FRAME.width;
const H = PHONE_FRAME.height;
/** Its thickness. */
export const THICKNESS = 44;
/** How far before a phone's middle its glass lies. */
export const GLASS_DEPTH = THICKNESS / 2 + 1;
const T = THICKNESS;
const BEVEL = 8;
const BEZEL = 7;
export const GLASS = { width: W - BEZEL * 2, height: H - BEZEL * 2, radius: 55 } as const;

function slab(width: number, height: number, radius: number) {
  const shape = new Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.absarc(x + width - radius, y + radius, radius, -Math.PI / 2, 0, false);
  shape.lineTo(x + width, y + height - radius);
  shape.absarc(x + width - radius, y + height - radius, radius, 0, Math.PI / 2, false);
  shape.lineTo(x + radius, y + height);
  shape.absarc(x + radius, y + height - radius, radius, Math.PI / 2, Math.PI, false);
  shape.lineTo(x, y + radius);
  shape.absarc(x + radius, y + radius, radius, Math.PI, Math.PI * 1.5, false);
  return shape;
}

/**
 * The front of a phone is layers on one plane: case, black face, glass, cover
 * glass. Each lies a fraction of a point above the one under it and is drawn
 * after it, and the camera's depth range is kept tight round the phones
 * (stage.ts), so the depth buffer tells them apart at any angle. A polygon
 * offset is not used: it grows with a surface's slant, and on a phone seen
 * from the side it pulled the front through the case's own edge.
 */
const LIFT = 0.5;
/** How strongly the cover glass mirrors the room: enough to read as glass, never enough to wash the screen. */
const COVER_SHINE = 0.07;

export type Phones = { readonly group: Group; dispose(): void };

/** A phone at each of `places`, its glass drawn with `glass` (the screen source's material). */
export function createPhones(places: readonly Placement[], glass: Material): Phones {
  const group = new Group();
  const disposables: { dispose(): void }[] = [];
  const matrices = places.map((place) => new Matrix4().compose(place.position, place.quaternion, new Vector3(1, 1, 1)));
  const instanced = (geometry: BufferGeometry, material: Material, order: number) => {
    const mesh = new InstancedMesh(geometry, material, matrices.length);
    matrices.forEach((matrix, at) => mesh.setMatrixAt(at, matrix));
    mesh.frustumCulled = false;
    mesh.renderOrder = order;
    group.add(mesh);
    disposables.push(geometry, material, mesh);
    return mesh;
  };

  const shell = new ExtrudeGeometry(slab(W - BEVEL * 2, H - BEVEL * 2, 62 - BEVEL), { depth: T - BEVEL * 2, bevelEnabled: true, bevelThickness: BEVEL, bevelSize: BEVEL, bevelSegments: 5, curveSegments: 20 });
  shell.translate(0, 0, -(T - BEVEL * 2) / 2);
  const plate = new ExtrudeGeometry(slab(158, 158, 42), { depth: 7, bevelEnabled: true, bevelThickness: 2.5, bevelSize: 2.5, bevelSegments: 3, curveSegments: 12 });
  plate.rotateY(Math.PI);
  plate.translate(-W / 2 + 106, H / 2 - 106, -T / 2);
  // Bare aluminium on the black field, mirroring the room (the scene's environment, stage.ts) a little.
  instanced(mergeGeometries([shell, plate])!, new MeshPhysicalMaterial({ color: 0xa9acb0, metalness: 1, roughness: 0.34, clearcoat: 0.3, clearcoatRoughness: 0.25 }), 0);
  shell.dispose();
  plate.dispose();

  const lenses = ([[-34, 34], [34, 34], [-34, -34]] as const).map(([x, y]) => {
    const lens = new CylinderGeometry(27, 27, 7, 32);
    lens.rotateX(Math.PI / 2);
    lens.translate(-W / 2 + 106 + x, H / 2 - 106 + y, -T / 2 - 13);
    return lens;
  });
  instanced(mergeGeometries(lenses)!, new MeshPhysicalMaterial({ color: 0x050608, roughness: 0.05, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.02 }), 0);
  for (const lens of lenses) lens.dispose();

  // Black to the case's edge under the glass.
  const face = new ShapeGeometry(slab(W - 3, H - 3, 60.5), 20);
  face.translate(0, 0, T / 2 + LIFT);
  instanced(face, new MeshBasicMaterial({ color: 0x000000 }), 1);

  // The glass, its uv running over the whole of it.
  const pane = new ShapeGeometry(slab(GLASS.width, GLASS.height, GLASS.radius), 20);
  const uv = pane.getAttribute("uv") as BufferAttribute;
  const position = pane.getAttribute("position") as BufferAttribute;
  for (let index = 0; index < uv.count; index += 1) uv.setXY(index, position.getX(index) / GLASS.width + 0.5, position.getY(index) / GLASS.height + 0.5);
  pane.translate(0, 0, T / 2 + LIFT * 2);
  // The source's material is the source's to dispose of.
  const screen = new InstancedMesh(pane, glass, matrices.length);
  matrices.forEach((matrix, at) => screen.setMatrixAt(at, matrix));
  screen.frustumCulled = false;
  screen.renderOrder = 2;
  group.add(screen);
  disposables.push(screen);

  // The cover glass: only what it mirrors, added over the picture. It adds
  // colour and leaves alpha alone, so it lies over whatever the glass shows.
  const cover = new MeshPhysicalMaterial({ color: 0x000000, roughness: 0.04, metalness: 0, transparent: true, depthWrite: false, envMapIntensity: COVER_SHINE });
  cover.blending = CustomBlending;
  cover.blendSrc = OneFactor;
  cover.blendDst = OneFactor;
  cover.blendSrcAlpha = ZeroFactor;
  cover.blendDstAlpha = OneFactor;
  const lid = pane.clone();
  lid.translate(0, 0, LIFT);
  instanced(lid, cover, 3);

  return {
    group,
    dispose() {
      for (const item of disposables) item.dispose();
    },
  };
}
