import { SPACE_LAYOUTS, type SpaceLayout } from "./space/layouts";

// How the phones are arranged on the field (the options control's "Layout").
// Every layout is in 3D: the phones are objects in a three.js scene (space/),
// and a layout only says where they stand. The cylinder is the one the work
// is aimed at (user, 2026-12-09); the 2D grid and the 3D grid were taken out
// of v3 then (the 2D grid is v0's and v2's).
//
// phone/, apps/ and seats.ts are what a phone is and shows, whatever the layout.
// Add a layout by naming it in space/layouts.ts and giving it an arrangement
// in space/arrange.ts.

export const FIELD_LAYOUTS = SPACE_LAYOUTS;
export type FieldLayout = SpaceLayout;
