"use client";

import { useMemo } from "react";
import type { LyricCue } from "../timeline/use-lyric-cue";
import type { PhoneApp } from "./apps/groups";

// The phones' score. The lyric falls into passages — wider than a line,
// narrower than a verse (PASSAGES). When a passage ends, the dice decide
// once for the whole grid: either every phone moves to another app together,
// each to a different one, or none does (after goldfishes pc/mobiles/1's
// hops). Every “We were toxic …” line locks every phone.
//
// Pure in (seats, passage): the dice are hashes, not Math.random, so a reload
// or a seek lands every phone on the app it had.

/**
 * How long a move takes. A move is always centred on the moment the new
 * passage begins: it starts MOVE_MS / 2 before and ends MOVE_MS / 2 after,
 * whatever MOVE_MS is.
 */
export const MOVE_MS = 750;

/** The lock screen takes 560 ms to come down (phone.module.css); a little after that the app beneath is covered. */
const LOCK_COVERS_MS = 620;
/** How long before a lock line the lock screen starts down: it is almost at rest (560 ms) when the first word lands. */
const LOCK_LEAD_MS = 480;
/** How long before the lock screen lifts the app beneath has already changed. */
const LOCK_LIFTS_LEAD_MS = 220;

/** How long before a move the next app is mounted, out of sight, so the move itself only moves. */
const PRELOAD_MS = 700;

/**
 * Phones mount their next app this far apart, so the mounts never land in one
 * frame; closer together when there are many seats, so the last still mounts
 * before the move starts.
 */
const PRELOAD_STAGGER_MS = 40;
const PRELOAD_SPREAD_MS = 600;

/** The chance the grid changes apps when a passage ends. */
const PASSAGE_CHANCE = 0.7;

/**
 * The first line (cue index) of each passage of “toxic till the end”. Each
 * “We were toxic …” line is a passage of its own.
 */
const PASSAGES: readonly number[] = [0, 2, 4, 8, 11, 12, 15, 16, 19, 21, 25, 28, 29, 32, 33, 35, 37, 40, 41, 44];

/**
 * The lines that lock every phone: every “We were toxic …” — “till the end”,
 * “till the end, end, end”, and the bare “We were toxic”.
 */
export function isLockLine(lyric: readonly string[]) {
  return lyric.join(" ").startsWith("We were toxic");
}

/** 0–1 from a passage and a salt. */
function dice(passage: number, salt: number) {
  let value = Math.imul(Math.imul(passage + 7, 0x9e3779b1) ^ 0x51ed27, 0x85ebca6b) >>> 0;
  value = Math.imul(value ^ (value >>> 13) ^ Math.imul(salt + 1, 0x27d4eb2f), 0xc2b2ae35) >>> 0;
  return ((value ^ (value >>> 16)) >>> 0) / 4_294_967_296;
}

/**
 * How a pool is dealt to the seats.
 * - `around`: phones in a ring (formation.ts). Unscattered, a phone takes its app by its place in its ring,
 *   so every ring shows the same apps in the same order.
 * - `scatter`: each phone has a place of its own in the pool instead (a hash of its seat): no order along
 *   a ring, and the rings unlike.
 * - `anchor`: seat `seat` shows `app` during passage `passage`; the whole deal is shifted to make it so.
 */
export type Deal = {
  readonly around: number;
  readonly scatter: boolean;
  readonly anchor: { readonly passage: number; readonly seat: number; readonly app: PhoneApp } | null;
};

/** How many places along the pool every phone has moved by passage `passage`. */
function turnAt(count: number, passage: number) {
  let turn = 0;
  for (let boundary = 1; boundary <= passage; boundary += 1) {
    if (count < 2 || dice(boundary, 1) >= PASSAGE_CHANCE) continue;
    // In a pool of eight or more, at least four places either way, so no phone is handed its neighbour's app.
    turn += count >= 8 ? 4 + Math.floor(dice(boundary, 2) * (count - 7)) : 1 + Math.floor(dice(boundary, 2) * (count - 1));
  }
  return turn;
}

/**
 * Every phone's app during passage `passage`, dealt from `pool` (the apps the
 * options control leaves on). At each passage change the dice either leave
 * the field as it is or turn every phone the same number of places along the
 * pool: all move, together.
 */
export function appsAt(pool: readonly PhoneApp[], seats: number, passage: number, deal: Deal): PhoneApp[] {
  const count = pool.length;
  const place = (seat: number) => (deal.scatter ? Math.floor(dice(seat, 7) * count) : seat % deal.around);
  const pinned = deal.anchor ? pool.indexOf(deal.anchor.app) : -1;
  const shift = deal.anchor && pinned >= 0 ? pinned - place(deal.anchor.seat) - turnAt(count, deal.anchor.passage) : 0;
  const turn = turnAt(count, passage) + shift;
  return Array.from({ length: seats }, (_, seat) => pool[(((place(seat) + turn) % count) + count) % count]!);
}

export type PhoneScore = {
  /** The app each seat is in. */
  readonly apps: readonly PhoneApp[];
  /** The app each seat moves to next, once it is time to mount it out of sight (null: none coming). */
  readonly upcoming: readonly (PhoneApp | null)[];
  /** Whether a lock line is being sung. */
  readonly locked: boolean;
};

/**
 * The score at the clock. The clock moves every frame; what this returns
 * changes only when a passage turns, a phone's preload comes due or a lock
 * line begins or ends, so the grid can skip every frame in between.
 */
/** As Deal, the anchor given by the moment its passage shows (song time) instead of the passage. */
export type Dealing = Omit<Deal, "anchor"> & { readonly anchor: { readonly atMs: number; readonly seat: number; readonly app: PhoneApp } | null };

export function usePhoneScore(cue: LyricCue, seats: number, pool: readonly PhoneApp[], dealing: Dealing): PhoneScore {
  const { currentTimeMs, wordTimings, lyricCues } = cue;
  // When each passage's apps take over, in song time. A move is centred on the passage's first word —
  // except round a lock line, where the lock screen is on its way down or up at that very moment and the
  // two motions ran over each other. There the apps change under cover: once the lock screen has come
  // down over a lock line, and just before it lifts off the line after one (phone/index.tsx shows the
  // new app at once while the phone is locked).
  const moveStarts = useMemo(
    () =>
      PASSAGES.map((cueIndex) => {
        const start = wordTimings.find((word) => word.cueIndex === cueIndex)?.startMs ?? 0;
        if (isLockLine(lyricCues[cueIndex] ?? [])) {
          // (The lock screen is down before the line begins, LOCK_LEAD_MS, so anywhere in the line is under cover.)
          // Under cover, and in the widest pause between two of the line's words: every phone changes app in
          // that one frame, and on a word's onset it held the word back (measured: 170 ms late).
          const onsets = wordTimings.filter((word) => word.cueIndex === cueIndex).map((word) => word.startMs);
          let best = start + LOCK_COVERS_MS;
          let widest = 0;
          for (let index = 1; index < onsets.length; index += 1) {
            const middle = (onsets[index - 1]! + onsets[index]!) / 2;
            const pause = onsets[index]! - onsets[index - 1]!;
            if (middle >= start + LOCK_COVERS_MS && pause > widest) {
              widest = pause;
              best = middle;
            }
          }
          return best;
        }
        if (cueIndex > 0 && isLockLine(lyricCues[cueIndex - 1] ?? [])) return start - LOCK_LIFTS_LEAD_MS;
        return start - MOVE_MS / 2;
      }),
    [lyricCues, wordTimings],
  );
  const begun = cue.wordIndex >= 0 || currentTimeMs > 0;
  /** The passage whose apps show at time `t`: its move started MOVE_MS / 2 before it begins. */
  const passageAt = (t: number) => {
    if (!begun) return 0;
    let passage = 0;
    for (let index = 1; index < moveStarts.length; index += 1) if (moveStarts[index]! <= t) passage = index;
    return passage;
  };

  const passage = passageAt(currentTimeMs);
  // How many seats, counted from the first, already hold the next passage's app out of sight.
  const stagger = Math.min(PRELOAD_STAGGER_MS, PRELOAD_SPREAD_MS / Math.max(1, seats));
  let preloading = 0;
  while (preloading < seats && passageAt(currentTimeMs + PRELOAD_MS - preloading * stagger) !== passage) preloading += 1;
  // The lock screen is already down when a lock line's first word is sung: it starts down a little before
  // the line, over the end of the line before, so the wallpaper is at rest and the word lands on it.
  const nextStart = wordTimings.find((word) => word.cueIndex === cue.cueIndex + 1)?.startMs;
  const coming = nextStart !== undefined && isLockLine(lyricCues[cue.cueIndex + 1] ?? []) && currentTimeMs >= nextStart - LOCK_LEAD_MS;
  const locked = isLockLine(cue.lyric) || coming;

  const { around, scatter } = dealing;
  const anchorPassage = dealing.anchor ? passageAt(dealing.anchor.atMs) : -1;
  const anchorSeat = dealing.anchor?.seat ?? -1;
  const anchorApp = dealing.anchor?.app;

  return useMemo(() => {
    const deal: Deal = { around, scatter, anchor: anchorApp ? { passage: anchorPassage, seat: anchorSeat, app: anchorApp } : null };
    const apps = appsAt(pool, seats, passage, deal);
    const next = preloading > 0 ? appsAt(pool, seats, passage + 1, deal) : apps;
    return {
      apps,
      upcoming: apps.map((app, seat) => (seat < preloading && next[seat] !== app ? next[seat]! : null)),
      locked,
    };
  }, [anchorApp, anchorPassage, anchorSeat, around, locked, passage, pool, preloading, scatter, seats]);
}
