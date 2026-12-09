"use client";

import dynamic from "next/dynamic";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { AudioSongClock } from "../clock/audio";
import { isTyping } from "../clock/keys";
import { PLAY_BAR_HEIGHT, PlayBar } from "../clock/play-bar";
import { PlayOverlay } from "../clock/play-overlay";
import { anchorSongClock, formatSongClock } from "../clock/wall-clock";
import { DesktopSurface, useSurface } from "../surface";
import { useLyricCue } from "../timeline/use-lyric-cue";
import { useSungLines } from "../timeline/use-sung-lines";
import { APPS, type PhoneApp } from "./apps/groups";
import { LOCK_FACES, LOCK_INKS, LOCK_STYLES, PhoneLockStyle, PhoneLockType, type LockStyle, type LockType } from "./apps/lock/style";
import type { Direction } from "./apps/types";
import { Controls } from "./controls";
import { ARCS, DEFAULT_ARC, DEFAULT_FORMATION, FORMATIONS, formationKey, phoneCount, type Arc, type Formation } from "./formation";
import { FIELD_LAYOUTS, type FieldLayout } from "./layout";
import { PHONE_HISTORY, PhoneDirection, PhoneLyricStyle, TEXT_SCALES, type LyricStyle } from "./phone";
import { usePhoneScore } from "./score";
import { fieldAt, SEQUENCE_MODES, type SequenceMode } from "./sequence";
import styles from "./field.module.css";

// The scene needs the browser: three.js is loaded on the client only.
const SpaceField = dynamic(() => import("./space"), { ssr: false });

// part4/v3 phones: many phones on one field, one song clock. Every phone
// takes the sung line into the interface the score gives its seat — a text
// thread, a note, a lock-screen notification — so one line is read many ways
// at once, while each phone stays an ordinary, usable phone.
//
// The options control (bottom right) and the address set: the sequence
// (staged, as the page opens: each part of the song has its own shot, sequence/;
// `?sequence=plain`: the field stays as the options have it), the layout
// (`?layout=cylinder`, `cylinder-in`, `sphere`, `sphere-in`: the phones as
// objects in a three.js scene; layout.ts), who sends the lyric in every chat app (the phone's owner, as the song is hers to say; `?direction=received` for the other person), the
// way a lock line is shown (`?lock=notification`, and for the typographic way `?face=0…6`, `?ink=difference`; apps/lock/style.ts), the
// lyric's size and weight (`?text=1.5`, `?bold=1`), the phones as a formation
// (`?phones=2x12`) and how much of a circle a ring takes (`?arc=180`; formation.ts), and which apps the phones are dealt.
//
// The field is a desktop surface, so the phones scale with the width of the
// window. The options control, the play bar (pause, scrub, step by section;
// Space and the arrow keys) and the play button are page chrome, not
// interfaces: they sit outside the surface at a fixed size. X hides the bar
// and the options control.

const DEFAULT_LAYOUT: FieldLayout = "cylinder";
/** The lyric a little larger than the interface sets it, so it reads from across a room. */
const DEFAULT_TEXT_SCALE = 1.2;
/** How long before a part begins the camera sets off for it (space/stage.ts TRAVEL_MS), so it arrives on the part's first word. */
const CAMERA_LEAD_MS = 520;
/** A few phones take the line a character at a time, as typed; from this many, a word at a time (timeline/use-sung-lines.ts Grain). */
const WORD_GRAIN_FROM = 10;

function query(name: string) {
  return typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get(name);
}

export default function Part4Phones() {
  // The surface draws nothing on the server, so reading the query here cannot mismatch its render.
  const [formation, setFormation] = useState<Formation>(() => FORMATIONS.find((entry) => formationKey(entry) === query("phones")) ?? DEFAULT_FORMATION);
  const [arc, setArc] = useState<Arc>(() => ARCS.find((entry) => String(entry) === query("arc")) ?? DEFAULT_ARC);
  const [layout, setLayout] = useState<FieldLayout>(() => FIELD_LAYOUTS.find((entry) => entry.id === query("layout"))?.id ?? DEFAULT_LAYOUT);
  // The apps the phones are dealt from (all of them), and whether every phone is held on its lock screen.
  const [pool, setPool] = useState<readonly PhoneApp[]>(APPS);
  const [locked, setLocked] = useState(false);
  const [sequence, setSequence] = useState<SequenceMode>(() => SEQUENCE_MODES.find((entry) => entry.id === query("sequence"))?.id ?? "staged");
  const [lockStyle, setLockStyle] = useState<LockStyle>(() => LOCK_STYLES.find((entry) => entry.id === query("lock"))?.id ?? "type");
  const [lockType, setLockType] = useState<LockType>(() => ({
    face: Number(query("face")) in LOCK_FACES ? Number(query("face")) : 0,
    ink: LOCK_INKS.find((entry) => entry.id === query("ink"))?.id ?? "white",
  }));
  const [direction, setDirection] = useState<Direction>(() => (query("direction") === "received" ? "received" : "sent"));
  const [lyric, setLyric] = useState<LyricStyle>(() => ({
    scale: TEXT_SCALES.find((scale) => scale === Number(query("text"))) ?? DEFAULT_TEXT_SCALE,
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
              <PhoneLockStyle.Provider value={lockStyle}>
              <PhoneLockType.Provider value={lockType}>
              <PhoneField sequence={sequence} layout={layout} formation={formation} arc={arc} pool={pool} locked={locked} />
              </PhoneLockType.Provider>
              </PhoneLockStyle.Provider>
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
          lockStyle={lockStyle}
          onLockStyle={setLockStyle}
          lockType={lockType}
          onLockType={setLockType}
          lyric={lyric}
          formation={formation}
          arc={arc}
          onArc={setArc}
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

type FieldOptions = { sequence: SequenceMode; layout: FieldLayout; formation: Formation; arc: Arc; pool: readonly PhoneApp[]; locked: boolean };

function PhoneField({ sequence, pool, locked, layout: chosenLayout, formation: chosenFormation, arc: chosenArc }: FieldOptions) {
  const { width, height } = useSurface();
  const cue = useLyricCue();
  // What the field is now: the options' own, or the shot of this part of the song.
  // An empty pool deals every app.
  const options = useMemo(
    () => ({ layout: chosenLayout, formation: chosenFormation, arc: chosenArc, focus: false, apps: pool.length > 0 ? pool : APPS }),
    [chosenArc, chosenFormation, chosenLayout, pool],
  );
  // The line a camera's journey from now, for the camera alone (sequence/index.ts fieldAt).
  const soon = cue.currentTimeMs + CAMERA_LEAD_MS;
  const ahead = cue.wordTimings.findLast((word) => word.wordIndex === 0 && word.startMs <= soon)?.cueIndex ?? cue.cueIndex;
  const { layout, formation, arc, focus, apps } = fieldAt(sequence, cue.cueIndex, Math.max(cue.cueIndex, ahead), options);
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
  const sung = useSungLines(cue, PHONE_HISTORY, phones >= WORD_GRAIN_FROM && !focus ? "word" : "character");
  const later = useDeferredValue(sung);
  const score = usePhoneScore(cue, phones, apps, formation.around);
  // A lock line is set word by word on the beat, across every phone at once: there the line is not
  // deferred, or each word came a little after it was sung.
  const lines = score.locked ? sung : later;
  const field = { width, height, formation, phones, arc, focus, locked, score, lines, lineKey: `${cue.cueIndex}`, clock, reducedMotion: cue.reducedMotion };

  return <main className={styles.field}><SpaceField {...field} layout={layout} /></main>;
}
