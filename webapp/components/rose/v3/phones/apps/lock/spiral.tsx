"use client";

import { memo, useContext, useId, useMemo } from "react";
import { LOCK_FACES, PhoneLockType } from "./style";
import styles from "./spiral.module.css";

// A line set small, in a spiral, in the middle of the glass: it starts at the
// top of the outer turn and winds inward, clockwise, like a snail's shell,
// each letter standing on the line with its head outward — as the turning
// discs of Duchamp's Anémic Cinéma (Rrose Sélavy, 1926) carry their
// sentences. The line arrives along it as it is typed.

/** The spiral, in the glass's own points, about its middle. */
const OUTER = 132;
/** How far the line comes inward in one whole turn. */
const PITCH = 40;
/** Enough of it for the longest line; the text takes what it needs. */
const TURNS = 3;
const STEPS = 240;

/** An Archimedean spiral as a path, from the top of the outer turn, clockwise, inward. */
function spiralPath() {
  const points: string[] = [];
  for (let step = 0; step <= STEPS; step += 1) {
    const turn = (step / STEPS) * TURNS;
    const angle = turn * Math.PI * 2 - Math.PI / 2;
    const radius = OUTER - turn * PITCH;
    points.push(`${step === 0 ? "M" : "L"}${(Math.cos(angle) * radius).toFixed(2)} ${(Math.sin(angle) * radius).toFixed(2)}`);
  }
  return points.join(" ");
}

const PATH = spiralPath();

function SpiralView({ text }: { text: string }) {
  const id = useId();
  const { face: chosen, ink } = useContext(PhoneLockType);
  const face = chosen in LOCK_FACES ? chosen : 0;
  // The face as chosen for the lock line, at this size.
  const font = useMemo(() => LOCK_FACES[face]!.font.replace("100px", "23px"), [face]);
  return (
    <svg className={styles.spiral} data-ink={ink} viewBox={`${-OUTER - 16} ${-OUTER - 16} ${(OUTER + 16) * 2} ${(OUTER + 16) * 2}`} aria-hidden="true">
      <defs>
        <path id={id} d={PATH} />
      </defs>
      <text className={styles.line} style={{ font }}>
        <textPath href={`#${id}`}>{text.toUpperCase()}</textPath>
      </text>
    </svg>
  );
}

export const Spiral = memo(SpiralView);
