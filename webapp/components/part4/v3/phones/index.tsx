"use client";

import dynamic from "next/dynamic";
import { useDeferredValue, useEffect, useState } from "react";
import { AudioSongClock } from "../clock/audio";
import { isTyping } from "../clock/keys";
import { PLAY_BAR_HEIGHT, PlayBar } from "../clock/play-bar";
import { PlayOverlay } from "../clock/play-overlay";
import { anchorSongClock, formatSongClock } from "../clock/wall-clock";
import { DesktopSurface, useSurface } from "../surface";
import { useLyricCue } from "../timeline/use-lyric-cue";
import { useSungLines } from "../timeline/use-sung-lines";
import { APPS, type PhoneApp } from "./apps/groups";
import type { Direction } from "./apps/types";
import { Controls } from "./controls";
import { FlatField } from "./flat";
import { DEFAULT_FORMATION, FORMATIONS, formationKey, phoneCount, type Formation } from "./formation";
import { FIELD_LAYOUTS, isSpace, type FieldLayout } from "./layout";
import { PHONE_HISTORY, PhoneDirection, PhoneLyricStyle, TEXT_SCALES, type LyricStyle } from "./phone";
import { usePhoneScore } from "./score";
import { fieldAt, SEQUENCE_MODES, type SequenceMode } from "./sequence";
import styles from "./field.module.css";

// three.js is loaded only when a 3D layout is chosen.
const SpaceField = dynamic(() => import("./space"), { ssr: false });

// part4/v3 phones: many phones on one field, one song clock. Every phone
// takes the sung line into the interface the score gives its seat — a text
// thread, a note, a lock-screen notification — so one line is read many ways
// at once, while each phone stays an ordinary, usable phone.
//
// The options control (bottom right) and the address set: the sequence
// (staged, as the page opens: each part of the song has its own shot, sequence/;
// `?sequence=plain`: the field stays as the options have it), the layout
// (2D: `grid`; 3D: `?layout=cylinder`, `cylinder-in`, `sphere`, `sphere-in`, the same
// phones as objects in a three.js scene; layout.ts), who sends the lyric in every chat app (`?direction=sent`), the
// lyric's size and weight (`?text=1.5`, `?bold=1`), the phones as a formation
// (`?phones=2x12`; formation.ts), and which apps the phones are dealt.
//
// The field is a desktop surface, so the phones scale with the width of the
// window. The options control, the play bar (pause, scrub, step by section;
// Space and the arrow keys) and the play button are page chrome, not
// interfaces: they sit outside the surface at a fixed size. X hides the bar
// and the options control.

const DEFAULT_LAYOUT: FieldLayout = "cylinder";
/** Past this many phones a line arrives a word at a time, not a character (timeline/use-sung-lines.ts Grain). */
const WORD_GRAIN_OVER = 24;

function query(name: string) {
  return typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get(name);
}

export default function Part4Phones() {
  // The surface draws nothing on the server, so reading the query here cannot mismatch its render.
  const [formation, setFormation] = useState<Formation>(() => FORMATIONS.find((entry) => formationKey(entry) === query("phones")) ?? DEFAULT_FORMATION);
  const [layout, setLayout] = useState<FieldLayout>(() => FIELD_LAYOUTS.find((entry) => entry.id === query("layout"))?.id ?? DEFAULT_LAYOUT);
  // The apps the phones are dealt from (all of them), and whether every phone is held on its lock screen.
  const [pool, setPool] = useState<readonly PhoneApp[]>(APPS);
  const [locked, setLocked] = useState(false);
  const [sequence, setSequence] = useState<SequenceMode>(() => SEQUENCE_MODES.find((entry) => entry.id === query("sequence"))?.id ?? "staged");
  const [direction, setDirection] = useState<Direction>(() => (query("direction") === "sent" ? "sent" : "received"));
  const [lyric, setLyric] = useState<LyricStyle>(() => ({
    scale: TEXT_SCALES.find((scale) => scale === Number(query("text"))) ?? 1,
    bold: query("bold") === "1",
  }));

  // X hides the page chrome (the play bar and the options control) and brings it back.
  const [chrome, setChrome] = useState(true);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "x" || isTyping(event)) return;
      setChrome((shown) => !shown);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <AudioSongClock>
      {/* The field fills the page above the play bar, or all of it while the chrome is hidden. */}
      <div style={{ position: "fixed", inset: `0 0 ${chrome ? PLAY_BAR_HEIGHT : 0}px 0` }}>
        <DesktopSurface fill="parent">
          <PhoneLyricStyle.Provider value={lyric}>
            <PhoneDirection.Provider value={direction}>
              <PhoneField sequence={sequence} layout={layout} formation={formation} pool={pool} locked={locked} />
            </PhoneDirection.Provider>
          </PhoneLyricStyle.Provider>
        </DesktopSurface>
      </div>
      {chrome ? (
        <Controls
          sequence={sequence}
          onSequence={setSequence}
          layout={layout}
          direction={direction}
          lyric={lyric}
          formation={formation}
          pool={pool}
          locked={locked}
          onLayout={setLayout}
          onDirection={setDirection}
          onLyric={setLyric}
          onFormation={setFormation}
          onPool={setPool}
          onLocked={setLocked}
        />
      ) : null}
      <PlayBar hidden={!chrome} />
      <PlayOverlay />
    </AudioSongClock>
  );
}

/** Re-renders when the wall clock's minute turns, even while the song is stopped. */
function useWallMinute() {
  const [, setMinute] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setMinute(Math.floor(Date.now() / 60_000)), 5_000);
    return () => window.clearInterval(timer);
  }, []);
}

type FieldOptions = { sequence: SequenceMode; layout: FieldLayout; formation: Formation; pool: readonly PhoneApp[]; locked: boolean };

function PhoneField({ sequence, pool, locked, ...options }: FieldOptions) {
  const { width, height } = useSurface();
  const cue = useLyricCue();
  // What the field is now: the options' own, or the shot of this part of the song.
  const { layout, formation } = fieldAt(sequence, cue.cueIndex, options);
  const phones = phoneCount(formation);

  // This runs every frame while the song plays; everything handed to the
  // layout is stable between the moments a phone actually changes.
  useWallMinute();
  anchorSongClock(cue.currentTimeMs);
  const clock = formatSongClock(cue.currentTimeMs);
  // In 3D, and in a crowd, the line arrives a word at a time.
  // Deferred: every phone renders again at each step of the line. As an urgent update that is one long
  // frame (55–70 ms at each new line with 48 phones, measured); deferred, React renders the phones in
  // slices between frames and the field keeps moving.
  const lines = useDeferredValue(useSungLines(cue, PHONE_HISTORY, isSpace(layout) || phones > WORD_GRAIN_OVER ? "word" : "character"));
  // An empty pool deals every app.
  const score = usePhoneScore(cue, phones, pool.length > 0 ? pool : APPS);
  const field = { width, height, formation, phones, locked, score, lines, lineKey: `${cue.cueIndex}`, clock, reducedMotion: cue.reducedMotion };

  return <main className={styles.field}>{isSpace(layout) ? <SpaceField {...field} layout={layout} /> : <FlatField {...field} />}</main>;
}
