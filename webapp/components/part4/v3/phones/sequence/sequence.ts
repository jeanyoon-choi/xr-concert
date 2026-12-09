import type { SectionId } from "../../song/sections";
import type { PhoneApp } from "../apps/groups";
import type { Arc, Formation } from "../formation";
import type { FieldLayout } from "../layout";

// The sequence: what the field is, part by part of the song. This file is the
// whole of the direction, and is meant to be changed freely: a shot names
// only what it changes; whatever it leaves out stays as the options control
// has it, and a part with no shot is the plain field. Delete a line to give a
// part back to the options.

export type Shot = {
  /** How the phones are arranged (layout.ts). */
  readonly layout?: FieldLayout;
  /** How many phones, and how they are grouped (formation.ts). */
  readonly formation?: Formation;
  /** How much of a circle a ring takes (formation.ts). */
  readonly arc?: Arc;
  /**
   * One phone, the nearest, fills the picture, seen from straight before it. The others stand where they
   * are, out of the picture; leaving a focus the camera draws back to all of them.
   */
  readonly focus?: boolean;
  /** The apps the phones are dealt from (apps/groups.ts); one app holds every phone on it. */
  readonly apps?: readonly PhoneApp[];
};

export const SEQUENCE: Readonly<Partial<Record<SectionId, Shot>>> = {
  // One phone fills the picture; at the first chorus the camera draws back to all of them.
  "verse-1": { focus: true, apps: ["messages"] },
  "pre-chorus-1": { focus: true, apps: ["voicemail"] },
};
