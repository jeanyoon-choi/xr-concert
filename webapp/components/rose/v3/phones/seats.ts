import type { SungLine } from "../song/lines";
import type { Arc, Formation } from "./formation";
import type { PhoneScore } from "./score";

// What every layout is given, and what it hands each seat's phone. A layout
// only decides where the phones are; what a phone shows is the same in all.

export type FieldProps = {
  /** The box, in the points of the surface the field sits on. */
  width: number;
  height: number;
  /** The phones as a formation, and how many that is. */
  formation: Formation;
  phones: number;
  /** How much of a circle a ring takes (3D rings only). */
  arc: Arc;
  /** Whether one phone, the nearest, fills the picture (3D only). */
  focus: boolean;
  /** Hold every phone on its lock screen. */
  locked: boolean;
  score: PhoneScore;
  /** The sung lines, oldest first; shared by every phone. */
  lines: readonly SungLine[];
  /** The same lines to the word, for the apps that need no more (phone/index.tsx; apps/typing.ts). */
  composed: readonly SungLine[];
  /** Changes with each line. */
  lineKey: string;
  clock: string;
  reducedMotion: boolean;
};

/** The props of the phone at `seat`, but for the width its layout shows it at. */
export function seatOf(field: FieldProps, seat: number) {
  return {
    seat,
    lines: field.lines,
    composed: field.composed,
    app: field.score.apps[seat]!,
    upcoming: field.score.upcoming[seat]!,
    locked: field.locked || field.score.locked,
    lineKey: field.lineKey,
    clock: field.clock,
    reducedMotion: field.reducedMotion,
  };
}
