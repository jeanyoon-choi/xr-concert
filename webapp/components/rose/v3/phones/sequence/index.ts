import { SECTIONS, sectionOf } from "../../song/sections";
import type { PhoneApp } from "../apps/groups";
import type { Arc, Formation } from "../formation";
import type { FieldLayout } from "../layout";
import { SEQUENCE, type Shot } from "./sequence";

// Two ways through the song (the options control's "Sequence"):
// - "staged", as the page opens: each part of the song has its own shot (sequence.ts).
// - "plain": the field stays as the options have it, from first line to last.

export const SEQUENCE_MODES = [
  { id: "staged", label: "Staged" },
  { id: "plain", label: "Plain" },
] as const;

export type SequenceMode = (typeof SEQUENCE_MODES)[number]["id"];

/** The field as the options control has it. */
export type Field = { readonly layout: FieldLayout; readonly formation: Formation; readonly arc: Arc; readonly focus: boolean; readonly text: number; readonly grain: "character" | "word" | null; readonly lock: "spiral" | "word" | null; readonly scatter: boolean; readonly enter: { readonly cueIndex: number; readonly app: PhoneApp } | null; readonly early: boolean; readonly apps: readonly PhoneApp[] };

/**
 * The field at line `cueIndex` (−1 before the first line, which belongs to
 * the first part): the options' own in "plain", and in "staged" the part's
 * shot laid over them.
 *
 * `ahead` is the line a moment from now. The camera goes by it, so a move
 * into or out of a focus is under way before the part begins and lands on
 * its first word. `early` is the line a little further off, for the apps of a
 * part that is entered (`early` in the result: those apps are dealt already,
 * though the part has not begun). Everything else changes with the part itself.
 */
/** The shot at line `cueIndex`: its part's, or of its part's several the last one begun. */
function shotAt(cueIndex: number): Shot | undefined {
  const section = sectionOf(cueIndex);
  const direction = SEQUENCE[section];
  if (!direction || !("length" in direction)) return direction;
  const line = cueIndex - SECTIONS.find((entry) => entry.id === section)!.from;
  return direction.findLast((cut) => (cut.fromLine ?? 0) <= line);
}

export function fieldAt(mode: SequenceMode, cueIndex: number, ahead: number, early: number, options: Field): Field {
  if (mode !== "staged") return options;
  const shot = shotAt(cueIndex);
  const next = shotAt(ahead);
  // A part that is entered (sequence.ts `enter`) deals its apps a little before it begins, so the phone
  // in focus has turned to its app by the time the camera leaves.
  const soon = shotAt(early);
  const entered = soon?.enter ? { shot: soon, cueIndex: early } : shot?.enter ? { shot, cueIndex } : null;
  const dealt = soon?.enter ? soon : shot;
  return {
    ...options,
    ...shot,
    focus: next?.focus ?? options.focus,
    apps: dealt?.apps ?? options.apps,
    scatter: dealt?.scatter ?? options.scatter,
    enter: entered ? { cueIndex: SECTIONS.find((entry) => entry.id === sectionOf(entered.cueIndex))!.from, app: entered.shot.enter! } : null,
    early: Boolean(soon?.enter) && sectionOf(early) !== sectionOf(cueIndex),
  };
}
