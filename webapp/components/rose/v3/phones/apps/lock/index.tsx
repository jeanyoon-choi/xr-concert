"use client";

import { memo, useContext } from "react";
import { SONG_DATE } from "../../../clock/wall-clock";
import type { PhoneApp } from "../groups";
import type { PhoneAppProps } from "../types";
import { isLockLine } from "../../score";
import { wallpaperOf } from "../../wallpapers";
import { Fill } from "./fill";
import { noticeOf, type Notice } from "./notify";
import { Spiral } from "./spiral";
import { PhoneLockStyle, PhoneLockType } from "./style";
import styles from "./lock.module.css";

// The iOS 18 lock screen, laid out as experiments-jyc SCC mobiles/1's
// measured one (os/lock.tsx: padlock, date, clock, the stack above the
// flashlight and camera). The sung line arrives as a notification from the
// app the phone was in (notify.ts), in that app's wording under its icon,
// typed character by character. iOS groups one app's notifications into a
// stack: the newest card in front, the earlier ones as cards tucked beneath
// it. Tapping the stack opens the app (held until the line changes).
//
// That is the "notification" way. In the "type" way (style.ts) nothing of the
// lock screen is left but its wallpaper, and the line, white on it, fills the
// glass from under the island to above the home indicator (fill.tsx).

function Glyph({ name }: { name: "padlock" | "flashlight" | "camera" }) {
  const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
  switch (name) {
    case "padlock":
      return <svg aria-hidden="true" viewBox="0 0 16 20" width="14" height="18"><rect x="1.5" y="8.5" width="13" height="10" rx="2.6" fill="currentColor" /><path d="M4.5 8.5V6a3.5 3.5 0 0 1 7 0v2.5" {...stroke} strokeWidth={2.2} /></svg>;
    case "flashlight":
      return <svg aria-hidden="true" viewBox="0 0 16 26" width="15" height="24"><path d="M3 1.5h10v4.2l-2.5 4V24.5h-5V9.7L3 5.7Z" {...stroke} strokeWidth={1.8} /><path d="M3.4 5.2h9.2" {...stroke} strokeWidth={1.6} /><circle cx="8" cy="14.5" r="1.4" fill="currentColor" /></svg>;
    case "camera":
      return <svg aria-hidden="true" viewBox="0 0 28 22" width="26" height="20"><path d="M2 7a2.6 2.6 0 0 1 2.6-2.6h3.2l1.9-2.9h8.6l1.9 2.9h3.2A2.6 2.6 0 0 1 26 7v11.4a2.6 2.6 0 0 1-2.6 2.6H4.6A2.6 2.6 0 0 1 2 18.4Z" {...stroke} strokeWidth={1.8} /><circle cx="14" cy="12.4" r="4.6" {...stroke} strokeWidth={1.8} /></svg>;
  }
}

function Card({ notice, age }: { notice: Notice; age: string }) {
  return (
    <span className={styles.card}>
      <span className={styles.icon}>
        {notice.icon ? <img src={notice.icon} alt="" width={38} height={38} decoding="sync" /> : <MessagesIcon />}
      </span>
      <span className={styles.title}>{notice.title}</span>
      <span className={styles.age}>{age}</span>
      <span data-lyric className={styles.body}>{notice.body}</span>
    </span>
  );
}

/** Messages has no store artwork; its icon as drawn on iOS. */
function MessagesIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 60 60" width={38} height={38}>
      <defs>
        <linearGradient id="rose-lock-messages-icon" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5df777" />
          <stop offset="1" stopColor="#0abd34" />
        </linearGradient>
      </defs>
      <rect width="60" height="60" fill="url(#rose-lock-messages-icon)" />
      <path d="M30 13.5c-10.6 0-19.2 7-19.2 15.6 0 5 2.9 9.4 7.4 12.3-.4 2.5-1.7 4.8-3.6 6.6 3.6-.1 6.9-1.6 9.3-3.8 1.9.4 4 .6 6.1.6 10.6 0 19.2-7 19.2-15.7S40.6 13.5 30 13.5Z" fill="#fff" />
    </svg>
  );
}

function LockApp({ seat, lines, clock, shown, act, source }: PhoneAppProps) {
  const app: PhoneApp = source && source !== "lock" ? source : "messages";
  const newest = lines.at(-1);
  // The group: the newest notification in front, up to two tucked beneath.
  const tucked = Math.min(2, lines.length - 1);
  const notice = newest ? noticeOf(app, seat, newest) : null;
  const typed = useContext(PhoneLockStyle) === "type";
  // The lock line itself, never the line before or after it: the lock screen is on its way down or up
  // while those are sung, and showed them for a moment.
  // And not the lock line before this one either: the lock screen comes down a little before its line
  // begins, and must come down empty.
  const last = lines.at(-1);
  const before = lines.at(-2);
  const line = last && isLockLine(last.words) ? last : before && isLockLine(before.words) ? before : undefined;

  const form = useContext(PhoneLockType).form;
  const spiral = form === "spiral";
  // Held through a part, a word at a time: the word being sung, alone, filling the glass.
  const alone = form === "word" && last && !isLockLine(last.words) ? last : undefined;
  // (A new array at each render: the bridge takes its line by word, so that is once a word.)
  const only = alone ? alone.words.slice(alone.sung - 1, alone.sung) : [];

  if (typed) {
    // Held through a part (spiral): the lock line that brought the wallpaper down fades away, and the
    // part's own line winds in, small, in the middle.
    const wound = spiral && last && !isLockLine(last.words) ? last : undefined;
    return (
      <section className={styles.lock} aria-label={(wound ?? line)?.full ?? "Lock screen"} inert={!shown} style={{ backgroundImage: wallpaperOf(seat).image }}>
        {/* (Where words follow alone, the lock line is gone the moment the first of them is there: nothing overlaps.) */}
        {line && !alone ? <Fill key={line.cueIndex} words={line.words} sung={line.sung} leaving={Boolean(wound)} /> : null}
        {wound ? <Spiral text={wound.text} /> : null}
        {alone && only.length ? <Fill key={`${alone.cueIndex}.${alone.sung}`} words={only} sung={1} cut /> : null}
      </section>
    );
  }

  return (
    <section className={styles.lock} aria-label="Lock screen" inert={!shown} style={{ backgroundImage: wallpaperOf(seat).image }}>
      <span className={styles.padlock}>
        <Glyph name="padlock" />
      </span>
      <span className={styles.date}>{SONG_DATE}</span>
      <span className={styles.clock}>{clock}</span>

      {notice ? (
        <button
          type="button"
          className={styles.stack}
          data-tucked={tucked}
          aria-label={`${tucked + 1} notifications from ${notice.title}`}
          onClick={() => act({ kind: "open", state: notice.state })}
        >
          {tucked > 1 ? <span className={styles.under} data-depth="2" /> : null}
          {tucked > 0 ? <span className={styles.under} data-depth="1" /> : null}
          <span key={newest!.cueIndex} className={styles.front}>
            <Card notice={notice} age="now" />
          </span>
        </button>
      ) : null}

      <span className={styles.button} data-side="left" aria-hidden="true">
        <Glyph name="flashlight" />
      </span>
      <span className={styles.button} data-side="right" aria-hidden="true">
        <Glyph name="camera" />
      </span>
    </section>
  );
}

export default memo(LockApp);
