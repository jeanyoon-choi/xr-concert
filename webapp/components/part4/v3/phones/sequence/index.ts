import { sectionOf } from "../../song/sections";
import type { PhoneApp } from "../apps/groups";
import type { Arc, Formation } from "../formation";
import type { FieldLayout } from "../layout";
import { SEQUENCE } from "./sequence";

// Two ways through the song (the options control's "Sequence"):
// - "staged", as the page opens: each part of the song has its own shot (sequence.ts).
// - "plain": the field stays as the options have it, from first line to last.

export const SEQUENCE_MODES = [
  { id: "staged", label: "Staged" },
  { id: "plain", label: "Plain" },
] as const;

export type SequenceMode = (typeof SEQUENCE_MODES)[number]["id"];

/** The field as the options control has it. */
export type Field = { readonly layout: FieldLayout; readonly formation: Formation; readonly arc: Arc; readonly focus: boolean; readonly apps: readonly PhoneApp[] };

/**
 * The field at line `cueIndex` (−1 before the first line, which belongs to
 * the first part): the options' own in "plain", and in "staged" the part's
 * shot laid over them.
 *
 * `ahead` is the line a moment from now. The camera goes by it, so a move
 * into or out of a focus is under way before the part begins and lands on
 * its first word; everything else changes with the part itself.
 */
export function fieldAt(mode: SequenceMode, cueIndex: number, ahead: number, options: Field): Field {
  if (mode !== "staged") return options;
  const shot = SEQUENCE[sectionOf(cueIndex)];
  const next = SEQUENCE[sectionOf(ahead)];
  return { ...options, ...shot, focus: next?.focus ?? options.focus };
}
