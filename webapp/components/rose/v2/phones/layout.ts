import { FLAT_LAYOUTS } from "./flat/layouts";
import { SPACE_LAYOUTS } from "./space/layouts";

// How the phones are arranged on the field (the options control's "Layout").
// There are two kinds, and each has its own way of drawing:
//
// - flat/   2D. The phones are laid out by CSS on the desktop surface.
// - space/  3D. The phones are objects in a three.js scene.
//
// Both show the same phones: phone/, apps/ and seats.ts are shared, so a
// change to an app or to the phone is a change in every layout. A layout only
// says where the phones are. Add one by naming it in its kind's layouts.ts
// and giving it an arrangement there.

export { FLAT_LAYOUTS, SPACE_LAYOUTS };
export const FIELD_LAYOUTS = [...FLAT_LAYOUTS, ...SPACE_LAYOUTS] as const;

export type FlatLayout = (typeof FLAT_LAYOUTS)[number]["id"];
export type SpaceLayout = (typeof SPACE_LAYOUTS)[number]["id"];
export type FieldLayout = FlatLayout | SpaceLayout;

export function isSpace(layout: FieldLayout): layout is SpaceLayout {
  return SPACE_LAYOUTS.some((entry) => entry.id === layout);
}
