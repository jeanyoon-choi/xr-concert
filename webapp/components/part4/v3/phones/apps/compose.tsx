import type { CSSProperties } from "react";
import type { SungLine } from "../../song/lines";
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

/** The typed line inside a composer field, with the app's caret; set in the field's own type. */
export function TypedLyric({ text, font, caret, padding = "7px 0", letterSpacing }: { text: string; font: string; caret: string; padding?: string; letterSpacing?: string }) {
  return (
    <span className={styles.typed} aria-hidden="true" style={{ font, padding, letterSpacing, "--caret": caret } as CSSProperties}>
      {text}
    </span>
  );
}
