"use client";

import { memo } from "react";
import { fitPhoneGrid } from "./fit";
import { Phone } from "../phone";
import { seatOf, type FieldProps } from "../seats";
import styles from "./flat.module.css";

// The 2D layouts (layouts.ts). Here the phones are ordinary elements, laid
// out by CSS on the desktop surface and scaled with it.
//
// "grid": the phones fitted into the box they are given (after goldfishes
// pc/mobiles/1). Seats run in reading order. Every prop changes
// only when something on a phone does — a typed character, a move, a lock
// line, the minute — never per frame.

function FlatFieldView(props: FieldProps) {
  const layout = fitPhoneGrid(props.width, props.height, props.phones);
  if (layout.width <= 0) return null;

  return (
    <div className={styles.box}>
      <div
        className={styles.grid}
        style={{ gridTemplateColumns: `repeat(${layout.columns}, ${layout.width}px)`, gridAutoRows: `${layout.height}px`, gap: layout.gap }}
      >
        {Array.from({ length: props.phones }, (_, seat) => (
          <div key={seat} className={styles.seat}>
            <Phone {...seatOf(props, seat)} width={layout.width} />
          </div>
        ))}
      </div>
    </div>
  );
}

export const FlatField = memo(FlatFieldView);
