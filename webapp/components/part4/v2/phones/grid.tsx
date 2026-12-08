"use client";

import { memo } from "react";
import type { SungLine } from "../song/lines";
import type { StateMode } from "./controls";
import type { FieldGrid } from "./layout";
import { Phone } from "./phone";
import type { PhoneScore } from "./score";
import styles from "./field.module.css";

// The phones on the grid the field gives them (layout.ts fitField): whole
// phones fitted inside the box, or bare screens covering it. Seats run in
// reading order. Every prop changes only when
// something on a phone does — a typed character, a move, a lock line, the
// minute — never per frame.

type Props = {
  /** Stable while the field's size, layout and phone count are. */
  layout: FieldGrid;
  mode: StateMode;
  score: PhoneScore;
  /** The sung lines, oldest first; shared by every phone. */
  lines: readonly SungLine[];
  /** Changes with each line. */
  lineKey: string;
  clock: string;
  reducedMotion: boolean;
};

function PhoneGridView({ layout, mode, score, lines, lineKey, clock, reducedMotion }: Props) {
  if (layout.phoneWidth <= 0) return null;
  const bare = layout.offsetY !== 0;
  // "score" and "lock" follow the score's apps; any other mode pins every phone to that app.
  const scored = mode === "score" || mode === "lock";
  const locked = mode === "lock" || (mode === "score" && score.locked);

  return (
    <div className={styles.box}>
      <div
        className={styles.grid}
        style={{ gridTemplateColumns: `repeat(${layout.columns}, ${layout.cellWidth}px)`, gridAutoRows: `${layout.cellHeight}px`, gap: layout.gap }}
      >
        {Array.from({ length: layout.seats }, (_, seat) => (
          <div key={seat} className={styles.seat}>
            {/* A bare screen: the frame is shifted so the cell shows only the glass below the status bar's band. */}
            <div className={styles.place} style={{ left: layout.offsetX, top: layout.offsetY }}>
            <Phone
              seat={seat}
              bare={bare}
              width={layout.phoneWidth}
              lines={lines}
              app={scored ? score.apps[seat]! : mode}
              upcoming={scored ? score.upcoming[seat]! : null}
              locked={locked}
              lineKey={lineKey}
              clock={clock}
              reducedMotion={reducedMotion}
            />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export const PhoneGrid = memo(PhoneGridView);
