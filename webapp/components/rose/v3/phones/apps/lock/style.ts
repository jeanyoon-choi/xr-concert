import { createContext } from "react";

// What a lock line ("We were toxic …") looks like once the lock screen has
// come down over the app (the options control's "Lock line").
// - "type": nothing of the lock screen but its wallpaper, and the line set
//   over all of it, each word stretched to fill its band (fill.tsx).
// - "notification": the iOS lock screen, the line as a notification from the
//   app the phone was in. The first way; kept.

export const LOCK_STYLES = [
  { id: "type", label: "Type" },
  { id: "notification", label: "Notification" },
] as const;

export type LockStyle = (typeof LOCK_STYLES)[number]["id"];

export const PhoneLockStyle = createContext<LockStyle>("type");

// How the "type" way sets the line (the options control's "Lock face" and "Lock ink").

const REST = ', "Helvetica Neue", Helvetica, Arial, "Apple SD Gothic Neo", sans-serif';

/**
 * The faces the line can be set in. Helvetica Neue Bold is the reference's
 * (experiments-jyc goldfishes pc/2d-mobiles/5, filters/word-paint.ts FACES[0])
 * and how it opens. The others are the heavy sans faces this Mac has (found by
 * measuring in the browser, 2026-12-09), kept near it: a line of stretched
 * capitals wants a dark, even stroke and plain forms. The reference's other
 * six (Impact, SF Black, Futura, Menlo, Didot, UltraLight) were tried first
 * and thrown out by the user.
 */
export const LOCK_FACES = [
  { label: "Helvetica", font: `700 100px "Helvetica Neue", Helvetica, Arial, "Apple SD Gothic Neo", sans-serif` },
  { label: "Helvetica Cond.", font: `900 condensed 100px "Helvetica Neue"${REST}` },
  { label: "Arial Black", font: `900 100px "Arial Black"${REST}` },
  { label: "Avenir Heavy", font: `900 100px "Avenir Next"${REST}` },
  { label: "Avenir Cond.", font: `900 100px "Avenir Next Condensed"${REST}` },
  { label: "DIN Cond.", font: `700 100px "DIN Condensed"${REST}` },
] as const;

/** White on the wallpaper, or the wallpaper's own colours turned over under the letters. */
export const LOCK_INKS = [
  { id: "difference", label: "Difference" },
  { id: "white", label: "White" },
] as const;

export type LockInk = (typeof LOCK_INKS)[number]["id"];
/**
 * What the typographic lock screen sets: a lock line filling the glass
 * (fill.tsx), or, where the sequence holds the lock screen through a part,
 * that part's line as a small spiral in the middle (spiral.tsx), or that
 * part's words one at a time, each filling the glass alone ("word").
 */
export type LockForm = "fill" | "spiral" | "word";
export type LockType = { readonly face: number; readonly ink: LockInk; readonly form: LockForm };

export const PhoneLockType = createContext<LockType>({ face: 0, ink: "difference", form: "fill" });
