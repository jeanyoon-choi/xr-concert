import type { SectionId } from "../../song/sections";
import { APP_GROUPS, type PhoneApp } from "../apps/groups";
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
  /** The lyric's size (the options control's "Size"), for this part only. */
  readonly text?: number;
  /**
   * The lock screen is held down through the part (its wallpaper, as a lock line leaves it), and the
   * part's line is set on it in this form ("spiral": small, winding in the middle; apps/lock/spiral.tsx.
   * "word": one word at a time, each filling the glass alone, as the lock line's words do together).
   */
  readonly lock?: "spiral" | "word";
  /** The apps the phones are dealt from (apps/groups.ts); one app holds every phone on it. */
  readonly apps?: readonly PhoneApp[];
  /** How the line arrives: by word, where it is otherwise typed by character (timeline/use-sung-lines.ts). */
  readonly grain?: "character" | "word";
  /** The apps are dealt in no order: each phone has a place of its own in them, and the rings are unlike. */
  readonly scatter?: boolean;
  /**
   * Coming out of a focus into this part: the phone in focus turns to this app first, a moment before the
   * camera leaves it, and the part's apps are dealt so that it is that phone's.
   */
  readonly enter?: PhoneApp;
};

/**
 * A part's direction: one shot for the whole of it, or several, each from one of the part's lines on
 * (`fromLine`, 0 the part's first; the first shot needs none). A later shot stands in place of the
 * earlier, it is not laid over it.
 */
export type Cut = Shot & { readonly fromLine?: number };

/** Every app that is a chat with one other person (apps/groups.ts). */
const CHATS: readonly PhoneApp[] = APP_GROUPS.find((group) => group.id === "chat")!.apps;

export const SEQUENCE: Readonly<Partial<Record<SectionId, Shot | readonly Cut[]>>> = {
  // One phone fills the picture; at the first chorus the camera draws back to all of them.
  // The one phone is read from close: its lyric is at the interface's own size.
  "verse-1": { focus: true, text: 1, apps: ["messages"] },
  "pre-chorus-1": { focus: true, text: 1, apps: ["voicemail"] },
  // Every chat app (the options control's "1 Chat"), in no order from phone to phone, moving on together
  // as the score does. (Tried before it: one app for every phone, which was dull; six of them in the same
  // order along both rings; those six scattered.) The one phone turns to KakaoTalk; then the camera draws
  // back to all of them.
  "chorus-1": { apps: CHATS, scatter: true, enter: "kakaotalk" },
  // "Ladies and gentlemen, I present to you: the ex" does not go back to the phones' apps: the wallpaper
  // the chorus's last "We were toxic" brought down stays, the big words fade, and the sentence winds in
  // small in the middle, as it is spoken (apps/lock/spiral.tsx).
  "spoken-interlude": { lock: "spiral" },
  // The wallpaper stays down from the chorus's last "We were toxic"; each word of the bridge fills the
  // glass alone and gives way to the next.
  bridge: { lock: "word", grain: "word" },
};
