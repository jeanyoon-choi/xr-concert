"use client";

import { useEffect, useMemo, useState } from "react";
import { AudioSongClock } from "../clock/audio";
import { isTyping } from "../clock/keys";
import { PLAY_BAR_HEIGHT, PlayBar } from "../clock/play-bar";
import { PlayOverlay } from "../clock/play-overlay";
import { anchorSongClock, formatSongClock } from "../clock/wall-clock";
import { DesktopSurface, useSurface } from "../surface";
import { useLyricCue } from "../timeline/use-lyric-cue";
import { useSungLines } from "../timeline/use-sung-lines";
import { Controls, PHONE_COUNTS, type StateMode } from "./controls";
import { PhoneGrid } from "./grid";
import { fitField, type FieldLayout } from "./layout";
import type { Direction } from "./apps/types";
import { PHONE_HISTORY, PhoneDirection, PhoneLyricStyle, TEXT_SCALES, type LyricStyle } from "./phone";
import { usePhoneScore } from "./score";
import styles from "./field.module.css";

// part4/v2 phones: many phones on one field, one song clock. Every phone
// takes the sung line into the interface the score gives its seat — a text
// thread, a note, a lock-screen notification — so one line is read many ways
// at once, while each phone stays an ordinary, usable phone. `?phones=` sets
// the count, `?layout=screens` shows bare screens covering the field instead
// of whole phones (the options control's "Layout"), `?direction=sent` makes
// the phone's owner the one sending the lyric in every chat app instead of the
// other person ("Messages"), `?text=1.5` (1.2, 2) the lyric's size and `?bold=1` its weight
// (the options control's "Text size"). The field is a desktop surface, so the phones scale with the
// width of the window. The options control, the play bar (pause, scrub, step
// by section; Space and the arrow keys) and the play button are page chrome,
// not interfaces: they sit outside the surface at a fixed size. X hides the
// bar and the options control.

const DEFAULT_PHONES = 12;

function query(name: string) {
  return typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get(name);
}

export default function Part4Phones() {
  // The surface draws nothing on the server, so reading the query here cannot mismatch its render.
  const [phones, setPhones] = useState(() => {
    const requested = Math.round(Number(query("phones")));
    return requested >= 1 ? Math.min(Math.max(...PHONE_COUNTS), requested) : DEFAULT_PHONES;
  });
  const [layout, setLayout] = useState<FieldLayout>(() => (query("layout") === "screens" ? "screens" : "phones"));
  // The seats the field shows, reported by it: more than `phones` when screens cover it.
  const [seats, setSeats] = useState(phones);
  const [direction, setDirection] = useState<Direction>(() => (query("direction") === "sent" ? "sent" : "received"));
  const [mode, setMode] = useState<StateMode>("score");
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
              <PhoneField layout={layout} phones={phones} mode={mode} onSeats={setSeats} />
            </PhoneDirection.Provider>
          </PhoneLyricStyle.Provider>
        </DesktopSurface>
      </div>
      {chrome ? <Controls direction={direction} onDirection={setDirection} layout={layout} seats={seats} onLayout={setLayout} lyric={lyric} phones={phones} mode={mode} onLyric={setLyric} onPhones={setPhones} onMode={setMode} /> : null}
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

function PhoneField({ layout, phones, mode, onSeats }: { layout: FieldLayout; phones: number; mode: StateMode; onSeats: (seats: number) => void }) {
  const { width, height } = useSurface();
  const grid = useMemo(() => fitField(layout, width, height, phones), [height, layout, phones, width]);
  useEffect(() => onSeats(grid.seats), [grid.seats, onSeats]);
  const cue = useLyricCue();

  // This runs every frame while the song plays; everything handed to the
  // grid is stable between the moments a phone actually changes.
  useWallMinute();
  anchorSongClock(cue.currentTimeMs);
  const clock = formatSongClock(cue.currentTimeMs);
  const lines = useSungLines(cue, PHONE_HISTORY);
  const score = usePhoneScore(cue, grid.seats);

  return (
    <main className={styles.field}>
      <PhoneGrid
        layout={grid}
        mode={mode}
        score={score}
        lines={lines}
        lineKey={`${cue.cueIndex}`}
        clock={clock}
        reducedMotion={cue.reducedMotion}
      />
    </main>
  );
}
