"use client";

import { useState, type ReactNode } from "react";
import { APPS, APP_GROUPS, type PhoneApp } from "../apps/groups";
import { PHONE_APPS } from "../apps/registry";
import { LOCK_FACES, LOCK_INKS, LOCK_STYLES, type LockStyle, type LockType } from "../apps/lock/style";
import type { Direction } from "../apps/types";
import { ARCS, FORMATIONS, formationKey, formationLabel, sameFormation, type Arc, type Formation } from "../formation";
import { FIELD_LAYOUTS, type FieldLayout } from "../layout";
import { TEXT_SCALES, type LyricStyle } from "../phone";
import { SEQUENCE_MODES, type SequenceMode } from "../sequence";
import styles from "./controls.module.css";

// The page's one option control, bottom right, as experiments-jyc draws it
// (design guideline; goldfishes pc/2d-mobiles/4 controls): a 42 px round dark
// button that inverts when open, above a white panel of 13 px headings and
// 12 px option chips. It never covers the play control.

const DIRECTIONS: readonly { id: Direction; label: string }[] = [
  { id: "sent", label: "Sent" },
  { id: "received", label: "Received" },
];

// The panel is folds (what an option is about, each under a rule with its
// current choice beside its title), rows in a fold (one option each, named at
// the left) and chips in a row (its values).

const FOLD_STORE = "nrf-xr.part4-v3.fold.";

function storedOpen(id: string, fallback: boolean) {
  try {
    const value = window.localStorage.getItem(FOLD_STORE + id);
    return value === null ? fallback : value === "1";
  } catch {
    return fallback;
  }
}

function storeOpen(id: string, open: boolean) {
  try {
    window.localStorage.setItem(FOLD_STORE + id, open ? "1" : "0");
  } catch {
    // Storage unavailable: the fold still works, it is only not remembered.
  }
}

/**
 * A fold under a rule, as experiments-jyc goldfishes bubble/9's panels fold (panels/controls.tsx
 * Section): its title, the current choice after it, and its rows only while open. Whether it is open is
 * remembered.
 */
function Section({ id, title, value, children }: { id: string; title: string; value: string; children: ReactNode }) {
  const [open, setOpen] = useState(() => storedOpen(id, true));
  return (
    <details
      className={styles.section}
      open={open}
      onToggle={(event) => {
        const next = event.currentTarget.open;
        if (next === open) return;
        setOpen(next);
        storeOpen(id, next);
      }}
    >
      <summary>
        {title}
        <span className={styles.value}>{value}</span>
      </summary>
      {open ? <div className={styles.body}>{children}</div> : null}
    </details>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={styles.row} role="group" aria-label={label}>
      <span className={styles.label}>{label}</span>
      <div className={styles.chips}>{children}</div>
    </div>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick}>
      {children}
    </button>
  );
}

export function Controls({
  sequence,
  onSequence,
  layout,
  direction,
  lockStyle,
  onLockStyle,
  lockType,
  onLockType,
  lyric,
  formation,
  arc,
  pool,
  locked,
  onLayout,
  onDirection,
  onLyric,
  onFormation,
  onArc,
  onPool,
  onLocked,
}: {
  /** Plain: the field stays as these options have it. Staged: each part of the song has its own shot (sequence/). */
  sequence: SequenceMode;
  onSequence: (sequence: SequenceMode) => void;
  /** How the phones are arranged in the scene (layout.ts). */
  layout: FieldLayout;
  onLayout: (layout: FieldLayout) => void;
  /** Who says the lyric in every chat app: the other person (received) or the phone's owner (sent). */
  direction: Direction;
  onDirection: (direction: Direction) => void;
  /** How a lock line ("We were toxic …") is shown (apps/lock/style.ts). */
  lockStyle: LockStyle;
  onLockStyle: (style: LockStyle) => void;
  /** The typographic lock line's face and ink. */
  lockType: LockType;
  onLockType: (type: LockType) => void;
  /** How every phone sets the lyric (phone/index.tsx PhoneLyricStyle). */
  lyric: LyricStyle;
  onLyric: (lyric: LyricStyle) => void;
  /** The phones as rings of so many each (formation.ts). */
  formation: Formation;
  onFormation: (formation: Formation) => void;
  /** How much of a circle a ring of the cylinder takes. */
  arc: Arc;
  onArc: (arc: Arc) => void;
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
          <Section id="sequence" title="Sequence" value={SEQUENCE_MODES.find((entry) => entry.id === sequence)!.label}>
            <Row label="Mode">
              {SEQUENCE_MODES.map(({ id, label }) => (
                <Chip key={id} on={sequence === id} onClick={() => onSequence(id)}>
                  {label}
                </Chip>
              ))}
            </Row>
          </Section>

          <Section id="layout" title="Layout" value={`${FIELD_LAYOUTS.find((entry) => entry.id === layout)!.label} · ${formationLabel(formation)}`}>
            <Row label="Shape">
              {FIELD_LAYOUTS.map(({ id, label }) => (
                <Chip key={id} on={layout === id} onClick={() => onLayout(id)}>
                  {label}
                </Chip>
              ))}
            </Row>
            <Row label="Phones">
              {FORMATIONS.map((entry) => (
                <Chip key={formationKey(entry)} on={sameFormation(formation, entry)} onClick={() => onFormation(entry)}>
                  {formationLabel(entry)}
                </Chip>
              ))}
            </Row>
            <Row label="Arc">
              {ARCS.map((entry) => (
                <Chip key={entry} on={arc === entry} onClick={() => onArc(entry)}>
                  {entry}°
                </Chip>
              ))}
            </Row>
          </Section>

          <Section id="lock" title="Lock line" value={lockStyle === "type" ? `${LOCK_FACES[lockType.face]!.label} · ${lockType.ink}` : "Notification"}>
            <Row label="Style">
              {LOCK_STYLES.map(({ id, label }) => (
                <Chip key={id} on={lockStyle === id} onClick={() => onLockStyle(id)}>
                  {label}
                </Chip>
              ))}
            </Row>
            <Row label="Face">
              {LOCK_FACES.map((face, index) => (
                <Chip key={face.label} on={lockType.face === index} onClick={() => onLockType({ ...lockType, face: index })}>
                  {face.label}
                </Chip>
              ))}
            </Row>
            <Row label="Ink">
              {LOCK_INKS.map(({ id, label }) => (
                <Chip key={id} on={lockType.ink === id} onClick={() => onLockType({ ...lockType, ink: id })}>
                  {label}
                </Chip>
              ))}
            </Row>
          </Section>

          <Section id="lyric" title="Lyric" value={`${direction} · ${lyric.scale}×`}>
            <Row label="Messages">
              {DIRECTIONS.map(({ id, label }) => (
                <Chip key={id} on={direction === id} onClick={() => onDirection(id)}>
                  {label}
                </Chip>
              ))}
            </Row>
            <Row label="Size">
              {TEXT_SCALES.map((scale) => (
                <Chip key={scale} on={lyric.scale === scale} onClick={() => onLyric({ ...lyric, scale })}>
                  {scale}×
                </Chip>
              ))}
              <Chip on={lyric.bold} onClick={() => onLyric({ ...lyric, bold: !lyric.bold })}>
                Bold
              </Chip>
            </Row>
          </Section>

          {/* The pool the phones are dealt from, by kind of interface. A chip puts an app in or takes it
              out; a kind's name does the same for all of it. */}
          <Section id="apps" title="Apps" value={pool.length === 0 || pool.length === APPS.length ? "all" : `${pool.length} of ${APPS.length}`}>
            <Row label="Pool">
              <Chip on={pool.length === APPS.length} onClick={() => onPool(APPS)}>
                All
              </Chip>
              <Chip on={pool.length === 0} onClick={() => onPool([])}>
                None
              </Chip>
              <Chip on={locked} onClick={() => onLocked(!locked)}>
                {PHONE_APPS.lock.label}
              </Chip>
            </Row>
            {APP_GROUPS.map((group) => {
              const apps = group.apps.filter((id): id is Exclude<PhoneApp, "lock"> => id !== "lock");
              const chosen = apps.filter((id) => pool.includes(id));
              return (
                <div key={group.id} className={styles.row} role="group" aria-label={group.label}>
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
                      <Chip key={id} on={pool.includes(id)} onClick={() => set([id], !pool.includes(id))}>
                        {PHONE_APPS[id].label}
                      </Chip>
                    ))}
                  </div>
                </div>
              );
            })}
          </Section>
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
