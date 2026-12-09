"use client";

import { useState } from "react";
import { APPS, APP_GROUPS, type PhoneApp } from "../apps/groups";
import { PHONE_APPS } from "../apps/registry";
import type { Direction } from "../apps/types";
import { FORMATIONS, formationKey, formationLabel, sameFormation, type Formation } from "../formation";
import { FLAT_LAYOUTS, SPACE_LAYOUTS, type FieldLayout } from "../layout";
import { TEXT_SCALES, type LyricStyle } from "../phone";
import { SEQUENCE_MODES, type SequenceMode } from "../sequence";
import styles from "./controls.module.css";

// The page's one option control, bottom right, as experiments-jyc draws it
// (design guideline; goldfishes pc/2d-mobiles/4 controls): a 42 px round dark
// button that inverts when open, above a white panel of 13 px headings and
// 12 px option chips. It never covers the play control.

const LAYOUT_KINDS = [
  { label: "2D", layouts: FLAT_LAYOUTS },
  { label: "3D", layouts: SPACE_LAYOUTS },
] as const;

const DIRECTIONS: readonly { id: Direction; label: string }[] = [
  { id: "received", label: "Received" },
  { id: "sent", label: "Sent" },
];

export function Controls({
  sequence,
  onSequence,
  layout,
  direction,
  lyric,
  formation,
  pool,
  locked,
  onLayout,
  onDirection,
  onLyric,
  onFormation,
  onPool,
  onLocked,
}: {
  /** Plain: the field stays as these options have it. Staged: each part of the song has its own shot (sequence/). */
  sequence: SequenceMode;
  onSequence: (sequence: SequenceMode) => void;
  /** How the phones are arranged on the field, in 2D or in 3D (layout.ts). */
  layout: FieldLayout;
  onLayout: (layout: FieldLayout) => void;
  /** Who says the lyric in every chat app: the other person (received) or the phone's owner (sent). */
  direction: Direction;
  onDirection: (direction: Direction) => void;
  /** How every phone sets the lyric (phone/index.tsx PhoneLyricStyle). */
  lyric: LyricStyle;
  onLyric: (lyric: LyricStyle) => void;
  /** The phones as rings of so many each (formation.ts). */
  formation: Formation;
  onFormation: (formation: Formation) => void;
  /** The apps the phones are dealt from; empty deals every app. */
  pool: readonly PhoneApp[];
  onPool: (pool: readonly PhoneApp[]) => void;
  /** Hold every phone on its lock screen. */
  locked: boolean;
  onLocked: (locked: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  // Kept in the seats' order, so the same choice always deals the same field.
  const set = (ids: readonly PhoneApp[], on: boolean) => onPool(APPS.filter((id) => (ids.includes(id) ? on : pool.includes(id))));

  return (
    <div className={styles.control} data-parametric-play-control>
      {open ? (
        <div id="part4-phone-options" className={styles.panel} role="group" aria-label="Phones">
          <p className={styles.heading}>Sequence</p>
          <div className={styles.chips} role="group" aria-label="Sequence">
            {SEQUENCE_MODES.map(({ id, label }) => (
              <button key={id} type="button" aria-pressed={sequence === id} onClick={() => onSequence(id)}>
                {label}
              </button>
            ))}
          </div>
          <p className={styles.heading}>Layout</p>
          {LAYOUT_KINDS.map((kind) => (
            <div key={kind.label} className={styles.group} role="group" aria-label={`${kind.label} layouts`}>
              <span className={styles.kind}>{kind.label}</span>
              <div className={styles.chips}>
                {kind.layouts.map(({ id, label }) => (
                  <button key={id} type="button" aria-pressed={layout === id} onClick={() => onLayout(id)}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <p className={styles.heading}>Phones</p>
          <div className={styles.chips} role="group" aria-label="Phones">
            {FORMATIONS.map((entry) => (
              <button key={formationKey(entry)} type="button" aria-pressed={sameFormation(formation, entry)} onClick={() => onFormation(entry)}>
                {formationLabel(entry)}
              </button>
            ))}
          </div>
          <p className={styles.heading}>Messages</p>
          <div className={styles.chips} role="group" aria-label="Messages">
            {DIRECTIONS.map(({ id, label }) => (
              <button key={id} type="button" aria-pressed={direction === id} onClick={() => onDirection(id)}>
                {label}
              </button>
            ))}
          </div>
          <p className={styles.heading}>Text size</p>
          <div className={styles.chips} role="group" aria-label="Text size">
            {TEXT_SCALES.map((scale) => (
              <button key={scale} type="button" aria-pressed={lyric.scale === scale} onClick={() => onLyric({ ...lyric, scale })}>
                {scale}×
              </button>
            ))}
            <button type="button" aria-pressed={lyric.bold} onClick={() => onLyric({ ...lyric, bold: !lyric.bold })}>
              Bold
            </button>
          </div>
          {/* Apps: the pool the phones are dealt from, by kind of interface. A chip
              puts an app in or takes it out; a kind's name does the same for all of it. */}
          <p className={styles.heading}>Apps</p>
          <div className={styles.chips} role="group" aria-label="All apps">
            <button type="button" aria-pressed={pool.length === APPS.length} onClick={() => onPool(APPS)}>
              All
            </button>
            <button type="button" aria-pressed={pool.length === 0} onClick={() => onPool([])}>
              None
            </button>
            <button type="button" aria-pressed={locked} onClick={() => onLocked(!locked)}>
              {PHONE_APPS.lock.label}
            </button>
          </div>
          {APP_GROUPS.map((group) => {
            const apps = group.apps.filter((id): id is Exclude<PhoneApp, "lock"> => id !== "lock");
            const chosen = apps.filter((id) => pool.includes(id));
            return (
              <div key={group.id} className={styles.group} role="group" aria-label={group.label}>
                <button
                  type="button"
                  className={styles.groupName}
                  aria-pressed={chosen.length === apps.length ? true : chosen.length > 0 ? "mixed" : false}
                  onClick={() => set(apps, chosen.length < apps.length)}
                >
                  {group.label}
                </button>
                <div className={styles.chips}>
                  {apps.map((id) => (
                    <button key={id} type="button" aria-pressed={pool.includes(id)} onClick={() => set([id], !pool.includes(id))}>
                      {PHONE_APPS[id].label}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
      <button
        type="button"
        className={styles.trigger}
        aria-label="Phone options"
        aria-expanded={open}
        aria-controls="part4-phone-options"
        onClick={() => setOpen((current) => !current)}
      >
        <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
          <rect x="3" y="3" width="5.5" height="9.5" rx="1.4" fill="none" stroke="currentColor" strokeWidth="1.4" />
          <rect x="11.5" y="3" width="5.5" height="9.5" rx="1.4" fill="none" stroke="currentColor" strokeWidth="1.4" />
          <path d="M3 16.5h14" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}
