"use client";

import { memo, useContext, useMemo } from "react";
import { LOCK_FACES, PhoneLockType } from "./style";
import styles from "./fill.module.css";

// A line set to fill the room it is given: one band for each of its words,
// top to bottom, and every word stretched both ways until its ink fills its
// band. White on the wallpaper; no ground of its own. The way of experiments-jyc goldfishes pc/2d-mobiles/5's
// cells (and SCC substitution/3 before it): a word has no size of its own,
// only the size of the place it is given.
//
// A band is there from the start, so nothing moves as the line is sung; its
// word appears when it is begun. Bands differ in height: each is as tall as
// its word set to the full width, so the stretch is one for the whole line.
// (Bands of equal height pulled short words — WE, THE — far wider than long
// ones, which is not the reference's tall, tight lettering.)

type Ink = { left: number; ascent: number; width: number; height: number };

let ruler: CanvasRenderingContext2D | null = null;
const measured = new Map<string, Ink | null>();

/** The box a word's ink takes at 100 px in a face: what is stretched to the band. */
function inkOf(face: number, word: string): Ink | null {
  const key = `${face}|${word}`;
  let ink = measured.get(key);
  if (ink !== undefined) return ink;
  ruler ??= document.createElement("canvas").getContext("2d");
  if (!ruler) return null;
  ruler.font = LOCK_FACES[face]!.font;
  const metrics = ruler.measureText(word);
  const width = metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight;
  const height = metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent;
  ink = width > 0 && height > 0 ? { left: metrics.actualBoundingBoxLeft, ascent: metrics.actualBoundingBoxAscent, width, height } : null;
  measured.set(key, ink);
  return ink;
}

/** Capitals, with nothing but letters and digits at the ends: punctuation has no ink worth a band's edge. */
const shout = (word: string) => word.toUpperCase().replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");

function FillView({ words, sung, leaving = false, cut = false }: { words: readonly string[]; sung: number; /** Its part is over: it fades away. */ leaving?: boolean; /** Its words are simply there, with no rise: for words that follow one another fast. */ cut?: boolean }) {
  const bands = useMemo(() => words.map(shout).filter(Boolean), [words]);
  const { face: chosen, ink: tone } = useContext(PhoneLockType);
  const face = chosen in LOCK_FACES ? chosen : 0;
  return (
    <div className={styles.fill} data-ink={tone} data-leaving={leaving || undefined} data-cut={cut || undefined} aria-hidden="true">
      {bands.map((word, index) => {
        const ink = inkOf(face, word);
        return (
          // (A word alone takes the whole room: shares that sum to less than one would leave part of it empty.)
          // A band is as tall as its word is when set to the full width, so every word is set across the
          // whole measure and all of them are stretched by the same amount: a short word stands tall, a long
          // one low, and no letter is pulled wider than another.
          <div key={index} className={styles.band} data-sung={index < sung || undefined} style={{ flexGrow: bands.length === 1 ? 1 : ink ? ink.height / ink.width : 0 }}>
            {ink ? (
              <svg className={styles.word} viewBox={`${-ink.left} ${-ink.ascent} ${ink.width} ${ink.height}`} preserveAspectRatio="none">
                <text x="0" y="0" style={{ font: LOCK_FACES[face]!.font }}>
                  {word}
                </text>
              </svg>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export const Fill = memo(FillView);
