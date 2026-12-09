"use client";

import { useMemo } from "react";
import { sungLines } from "../song/lines";
import { LYRIC_LEAD_MS, type LyricCue } from "./use-lyric-cue";

// The arrived lines at the clock, oldest first. The newest word is typed
// character by character from its onset, at a typing pace that never runs
// past the next word, so every lyric slot grows as if typed. Recomputed only
// when a character appears; one array is shared by every surface on a page.

/** A typist's pace per character, capped so a word finishes before the next one. */
const CHARACTER_MS = 55;

/** How long a line stands in the composer, typed to its last character, before it is sent. */
const SEND_BEAT_MS = 380;

/** How much of the newest word is typed, and whether it has stood whole for a beat. */
function typing(cue: LyricCue) {
  const word = cue.wordIndex >= 0 ? cue.wordTimings[cue.wordIndex] : undefined;
  if (!word) return { characters: Infinity, rested: true };
  const length = word.word.length;
  const span = Math.min(length * CHARACTER_MS, word.durationMs * 0.8);
  const elapsed = cue.currentTimeMs + LYRIC_LEAD_MS - word.startMs;
  return {
    characters: span <= 0 ? length : Math.min(length, Math.max(1, Math.ceil((elapsed / span) * length))),
    rested: elapsed >= span + SEND_BEAT_MS,
  };
}

/**
 * How finely the newest word arrives: character by character, or whole.
 * Every phone on a page renders again at each step, so a crowded field takes
 * the line a word at a time.
 */
export type Grain = "character" | "word";

export function useSungLines(cue: LyricCue, limit: number, grain: Grain = "character") {
  const { lyricCues, wordTimings, wordIndex } = cue;
  const { characters, rested } = typing(cue);
  const typed = grain === "word" ? Infinity : characters;
  // A message is sent only after its last word has been typed out and has stood for a beat: the whole line
  // is read in the composer first. (Sent in the same moment as its last character, it looked sent
  // unfinished.) Only the last word's matters, so this turns once a line.
  const word = wordIndex >= 0 ? wordTimings[wordIndex] : undefined;
  const last = word ? word.wordIndex === lyricCues[word.cueIndex]!.length - 1 : false;
  const finished = !word || (last && rested);
  return useMemo(() => sungLines(lyricCues, wordTimings, wordIndex, limit, typed, finished), [finished, limit, lyricCues, typed, wordIndex, wordTimings]);
}
