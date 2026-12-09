import type { SectionId } from "../../song/sections";
import type { Formation } from "../formation";
import type { FieldLayout } from "../layout";

// The sequence: what the field is, part by part of the song. A shot names
// only what it changes; whatever it leaves out stays as the options control
// has it, and a part with no shot is the plain field. Add direction by giving
// a part a shot here.

export type Shot = {
  /** How the phones are arranged (layout.ts). */
  readonly layout?: FieldLayout;
  /** How many phones, and how they are grouped (formation.ts). */
  readonly formation?: Formation;
};

export const SEQUENCE: Readonly<Partial<Record<SectionId, Shot>>> = {
  // The song opens on one phone, alone, seen from straight before it.
  "verse-1": { layout: "cylinder", formation: { rows: 1, around: 1 } },
};
