import { sectionOf } from "../../song/sections";
import type { Formation } from "../formation";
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
export type Field = { readonly layout: FieldLayout; readonly formation: Formation };

/**
 * The field at line `cueIndex` (−1 before the first line, which belongs to
 * the first part): the options' own in "plain", and in "staged" the part's
 * shot laid over them.
 */
export function fieldAt(mode: SequenceMode, cueIndex: number, options: Field): Field {
  const shot = mode === "staged" ? SEQUENCE[sectionOf(cueIndex)] : undefined;
  return shot ? { ...options, ...shot } : options;
}
