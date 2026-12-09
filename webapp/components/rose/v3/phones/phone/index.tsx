"use client";

import { createContext, memo, useCallback, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { SungLine } from "../../song/lines";
import { PhoneSurface } from "../../surface";
import type { PhoneApp } from "../apps/groups";
import { COMPOSERS } from "../apps/compose";
import { PhoneLockStyle, PhoneLockType } from "../apps/lock/style";
import { PHONE_APPS } from "../apps/registry";
import type { Direction, PhoneAction, Reply } from "../apps/types";
import { MOVE_MS } from "../score";
import styles from "./phone.module.css";

// One phone (after goldfishes pc/mobiles/1): someone's phone in use, moving
// between apps (score.ts). A move is a scroll: the next app rises from below
// as the one before is carried up. On a lock line the lock screen comes
// down over the app, its notifications from that app, and goes back up after.
// Each phone has its own signal, Wi-Fi and battery.
//
// Drawn at native points (404 × 858, glass 390 × 844) on a phone surface,
// which shows it at whatever width the phone is given.

/** Lines a phone needs: the longest history any state keeps. */
export const PHONE_HISTORY = Math.max(...Object.values(PHONE_APPS).map((state) => state.history));

/**
 * How every phone sets the lyric (the options control's "Text size"). Only the
 * element holding the lyric changes (an app marks it `data-lyric`): at a scale
 * other than 1 its type and its own bubble or box grow together, and `bold`
 * sets it in bold. The rest of the interface keeps its size. Applied here, for
 * every app at once (phone.module.css); no app knows the values.
 */
export type LyricStyle = { readonly scale: number; readonly bold: boolean };
export const PhoneLyricStyle = createContext<LyricStyle>({ scale: 1, bold: false });
export const TEXT_SCALES = [1, 1.2, 1.5, 2] as const;

/** Who says the lyric in every chat app (apps/types.ts Direction; the options control's "Messages"). */
export const PhoneDirection = createContext<Direction>("received");

type Props = {
  seat: number;
  /** The width the phone is shown at, in the points of the surface it sits on. */
  width: number;
  /** The sung lines, oldest first, at most PHONE_HISTORY; shared by every phone. */
  lines: readonly SungLine[];
  /** The same lines to the word: what an app is given when a character changes nothing in it but its composer (apps/typing.ts). */
  composed: readonly SungLine[];
  /** The app the phone is in. */
  app: PhoneApp;
  /** The app it will move to next, mounted out of sight ahead of the move (null: none coming). */
  upcoming: PhoneApp | null;
  /** Whether a lock line is being sung. */
  locked: boolean;
  /** Changes with each line: an app opened from the lock screen holds until then. */
  lineKey: string;
  clock: string;
  reducedMotion: boolean;
};

/** What a participant sent from a phone stays, up to this many. */
const REPLIES_KEPT = 24;

/** A seat's status bar: signal bars (1–4), Wi-Fi arcs (1–3), battery (%). */
function statusOf(seat: number) {
  const roll = (salt: number) => ((Math.imul(seat + 3, 0x9e3779b1) ^ Math.imul(salt, 0x85ebca6b)) >>> 0) / 4_294_967_296;
  return {
    signal: 1 + Math.floor(roll(1) * 4),
    wifi: 1 + Math.floor(roll(2) * 3),
    battery: Math.round(6 + roll(3) * 94),
  };
}

function Signal({ bars }: { bars: number }) {
  return (
    <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor" aria-hidden="true">
      {[
        [0, 8, 4],
        [5, 5.5, 6.5],
        [10, 3, 9],
        [15, 0, 12],
      ].map(([x, y, h], index) => (
        <rect key={index} x={x} y={y} width="3" height={h} rx="0.8" opacity={index < bars ? 1 : 0.3} />
      ))}
    </svg>
  );
}

function Wifi({ arcs }: { arcs: number }) {
  return (
    <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor" aria-hidden="true">
      <path opacity={arcs >= 3 ? 1 : 0.3} d="M8 2.2c2.4 0 4.6.9 6.2 2.5l1.2-1.2A10.4 10.4 0 0 0 8 .5C5.2.5 2.6 1.6.6 3.5l1.2 1.2A8.7 8.7 0 0 1 8 2.2z" />
      <path opacity={arcs >= 2 ? 1 : 0.3} d="M8 5.6c1.5 0 2.8.6 3.8 1.5L13 5.9A7 7 0 0 0 8 3.9a7 7 0 0 0-5 2l1.2 1.2c1-.9 2.3-1.5 3.8-1.5z" />
      <path d="M8 9c.6 0 1.1.2 1.5.6L8 11.5 6.5 9.6c.4-.4.9-.6 1.5-.6z" />
    </svg>
  );
}

/**
 * The app open now. When it changes, the new app rises from below as the old
 * one is carried up with it, like one scrolled sheet; transform only. The
 * next app is mounted ahead, out of sight below, under the same key, so when
 * the move starts nothing mounts: the layer only starts moving. The old app
 * is dropped as soon as the move ends. `still`: the new app is there at once.
 */
function Slide({ id, children, next, still }: { id: string; children: ReactNode; next: { id: string; node: ReactNode } | null; still: boolean }) {
  const [current, setCurrent] = useState({ id, node: children });
  const [leaving, setLeaving] = useState<{ id: string; node: ReactNode } | null>(null);
  if (current.id !== id) {
    // Under the lock screen the app changes at once: there is nothing to see of a scroll, and it must be
    // over before the lock screen lifts.
    setLeaving(still ? null : { id: current.id, node: current.node });
    setCurrent({ id, node: children });
  }
  const node = current.id === id ? children : current.node;
  return (
    <>
      {leaving ? (
        <div key={leaving.id} className={styles.slideLayer} data-phase="out">
          {leaving.node}
        </div>
      ) : null}
      <div
        key={id}
        className={styles.slideLayer}
        data-phase={leaving ? "in" : undefined}
        onAnimationEnd={(event) => {
          if (event.target === event.currentTarget) setLeaving(null);
        }}
      >
        {node}
      </div>
      {next && next.id !== id && next.id !== leaving?.id ? (
        <div key={next.id} className={styles.slideLayer} data-phase="waiting" aria-hidden="true">
          {next.node}
        </div>
      ) : null}
    </>
  );
}

/** An app's share of the lines, the same array for the same lines: every phone asks, at every character. */
const shares = new WeakMap<readonly SungLine[], Map<number, readonly SungLine[]>>();
function share(lines: readonly SungLine[], history: number) {
  if (lines.length <= history) return lines;
  let byHistory = shares.get(lines);
  if (!byHistory) shares.set(lines, (byHistory = new Map()));
  let kept = byHistory.get(history);
  if (!kept) byHistory.set(history, (kept = lines.slice(-history)));
  return kept;
}

function PhoneView({ seat, width, lines, composed, app, upcoming, locked, lineKey, clock, reducedMotion }: Props) {
  const [replies, setReplies] = useState<readonly Reply[]>([]);
  const [opened, setOpened] = useState<{ lineKey: string; state: PhoneApp } | null>(null);
  const openedNow = opened && opened.lineKey === lineKey ? opened.state : null;
  // A notification tapped on the lock screen unlocks into its app.
  const lockShown = locked && !openedNow;
  const appShown = openedNow && openedNow !== "lock" ? openedNow : app;
  const status = useMemo(() => statusOf(seat), [seat]);
  const lyric = useContext(PhoneLyricStyle);
  const direction = useContext(PhoneDirection);
  // Under a typographic lock line the glass is the line's alone: the home indicator goes too.
  const lockStyle = useContext(PhoneLockStyle);
  const bare = lockShown && lockStyle === "type";

  // The line a reply follows is read when the reply is sent, so `act` keeps
  // its identity while the line is typed.
  const newestCue = useRef(-1);
  useEffect(() => {
    newestCue.current = lines.at(-1)?.cueIndex ?? -1;
  }, [lines]);
  const act = useCallback(
    (action: PhoneAction) => {
      if (action.kind === "open") {
        setOpened({ lineKey, state: action.state });
        return;
      }
      setReplies((current) => [
        ...current.slice(-(REPLIES_KEPT - 1)),
        { id: (current.at(-1)?.id ?? 0) + 1, text: action.text, afterCue: newestCue.current },
      ]);
    },
    [lineKey],
  );

  // To the word where a character would change nothing in the app but its composer, which reads the
  // characters itself (apps/typing.ts); and on the typographic lock screen, which is set by the word
  // (the spiral excepted: it is typed).
  const lockType = useContext(PhoneLockType);
  const slice = (state: PhoneApp) => {
    const byWord = state === "lock" ? lockStyle === "type" && lockType.form !== "spiral" : direction === "sent" && COMPOSERS.has(state);
    return share(byWord ? composed : lines, PHONE_APPS[state].history);
  };
  const renderApp = (state: PhoneApp, shown: boolean) => {
    const { Screen } = PHONE_APPS[state];
    return (
      <div className={styles.layer} data-state={state} data-shown={shown || undefined}>
        <Screen direction={direction} seat={seat} lines={slice(state)} replies={replies} clock={clock} shown={shown} reducedMotion={reducedMotion} act={act} />
      </div>
    );
  };
  const { Screen: Lock } = PHONE_APPS.lock;
  const tone = PHONE_APPS[lockShown ? "lock" : appShown].statusTone;

  return (
    <PhoneSurface width={width}>
    <div
      className={styles.phone}
      style={{ "--move-ms": `${MOVE_MS}ms`, "--lyric-scale": lyric.scale } as CSSProperties}
      data-lyric-scaled={lyric.scale !== 1 || undefined}
      data-lyric-bold={lyric.bold || undefined}
      data-reduced-motion={reducedMotion || undefined}
    >
      <div className={styles.glass}>
        <Slide id={appShown} still={lockShown} next={upcoming && !openedNow ? { id: upcoming, node: renderApp(upcoming, false) } : null}>
          {renderApp(appShown, !lockShown)}
        </Slide>
        <div className={styles.lockLayer} data-state="lock" data-shown={lockShown || undefined}>
          <Lock direction={direction} seat={seat} lines={slice("lock")} replies={replies} clock={clock} shown={lockShown} reducedMotion={reducedMotion} act={act} source={app} />
        </div>
        <div className={styles.statusBar} data-tone={tone} aria-hidden="true">
          <span className={styles.statusTime}>{clock}</span>
          <span />
          <span className={styles.statusRight}>
            <Signal bars={status.signal} />
            <Wifi arcs={status.wifi} />
            <span className={styles.battery} data-low={status.battery <= 20 || undefined}>
              <span className={styles.batteryLevel} style={{ width: `${status.battery}%` }} />
            </span>
          </span>
        </div>
        <span className={styles.island} aria-hidden="true" />
        {bare ? null : <span className={styles.homeIndicator} data-tone={tone} aria-hidden="true" />}
      </div>
    </div>
    </PhoneSurface>
  );
}

export const Phone = memo(PhoneView);
