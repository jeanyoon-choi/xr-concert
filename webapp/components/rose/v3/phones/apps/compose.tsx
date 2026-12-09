import { useLayoutEffect, useRef, type CSSProperties } from "react";
import type { SungLine } from "../../song/lines";
import { refollow } from "./follow";
import { useTyping } from "./typing";
import styles from "./compose.module.css";

// "Sent" (apps/types.ts Direction): the phone's own side is the singer. As in
// any chat app, a message is typed into the composer and appears in the
// thread once sent, so the line being sung sits in the field, growing, and
// lands as an outgoing bubble once its last word has been typed out.

/** The line still being typed: begun, and not yet typed to its end. */
export function pendingLine(lines: readonly SungLine[]) {
  const last = lines.at(-1);
  return last && !last.typed ? last : undefined;
}

/** The lines already sent: every line but the one still being typed. */
export function sentLines(lines: readonly SungLine[]) {
  const pending = pendingLine(lines);
  return pending ? lines.filter((line) => line !== pending) : lines;
}

/** Put on the composer's field while a line is typed in it: its input lies over the text, for a tap. */
export const typedField = styles.holder!;

/**
 * The apps whose lyric, sent, is typed into a composer (TypedLyric) and changes nothing else until it is
 * sent: these take their lines a word at a time, and the field takes the characters (typing.ts).
 */
export const COMPOSERS: ReadonlySet<string> = new Set(["messages", "discord", "instagram-dm", "karrot", "kakaotalk", "signal", "snapchat", "whatsapp"]);

/**
 * The typed line inside a composer field, with the app's caret; set in the field's own type.
 * `text` is the line as the app has it, to the word; what is shown is the same line to the character
 * (typing.ts) whenever that is the line being typed — one is the beginning of the other.
 */
export function TypedLyric({ text, font, caret, padding = "7px 0", letterSpacing }: { text: string; font: string; caret: string; padding?: string; letterSpacing?: string }) {
  const live = useTyping();
  const shown = live && (text.startsWith(live) || live.startsWith(text)) ? live : text;
  // The field grows by a line when a word wraps; the thread above it keeps its end in view.
  const ref = useRef<HTMLSpanElement>(null);
  const height = useRef(0);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const now = element.offsetHeight;
    if (height.current && now !== height.current) refollow(element);
    height.current = now;
  }, [shown]);
  return (
    <span ref={ref} className={styles.typed} aria-hidden="true" style={{ font, padding, letterSpacing, "--caret": caret } as CSSProperties}>
      {shown}
    </span>
  );
}
