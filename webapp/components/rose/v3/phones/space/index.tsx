"use client";

import { memo, useEffect, useMemo, useRef, useState, type ComponentProps } from "react";
import { createPortal } from "react-dom";
import { PHONE_FRAME, useSurface } from "../../surface";
import { Phone } from "../phone";
import { seatOf, type FieldProps } from "../seats";
import { ARRANGEMENTS } from "./arrange";
import type { SpaceLayout } from "./layouts";
import { createDomScreens } from "./screens/dom";
import { startStage, type Stage } from "./stage";
import styles from "./space.module.css";

// The 3D layouts (layouts.ts). Here the phones are objects in a three.js
// scene: arrange.ts says where each stands, phones.ts what a phone is,
// stage.ts the scene and the mouse, screens/ what the glass shows.
//
// The phones themselves are the same as in 2D: React renders each seat's
// <Phone> (phone/, apps/, seats.ts), here into the element its glass shows.
// In space they are looked at, not used: the mouse belongs to the camera.

type PhoneProps = ComponentProps<typeof Phone>;

/** The camera's journey (stage.ts TRAVEL_MS) and a little after. */
const SETTLE_MS = 1000;

/** A seat's phone, which stops rendering while its glass is turned away and catches up when it turns back. */
const SeatPhone = memo(
  function SeatPhone({ phone }: { awake: boolean; phone: PhoneProps }) {
    return <Phone {...phone} />;
  },
  (before, after) =>
    after.awake ? before.awake && (Object.keys(after.phone) as (keyof PhoneProps)[]).every((key) => before.phone[key] === after.phone[key]) : !before.awake,
);

/** One element per seat: the glass (what three.js moves) and, inside it, where React renders the phone. */
function makeGlass() {
  const glass = document.createElement("div");
  glass.className = styles.glass!;
  const phone = document.createElement("div");
  phone.className = styles.phone!;
  glass.append(phone);
  return { glass, phone };
}

type Props = FieldProps & { layout: SpaceLayout };

function SpaceFieldView(props: Props) {
  const { width, height, phones, layout } = props;
  const { rows, around } = props.formation;
  const { arc, focus } = props;
  const { scale } = useSurface();
  const picture = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLCanvasElement | null>(null);
  const layer = useRef<HTMLDivElement>(null);
  const stage = useRef<Stage | null>(null);
  const glasses = useMemo(() => Array.from({ length: phones }, makeGlass), [phones]);
  const [asleep, setAsleep] = useState<ReadonlySet<number>>(new Set());

  useEffect(() => {
    const over = picture.current;
    const under = layer.current;
    if (!over || !under) return;
    // A canvas of its own for every scene, made and thrown away with it: a WebGL context set up for one
    // arrangement is never handed to the next.
    const canvas = document.createElement("canvas");
    canvas.className = styles.view!;
    over.append(canvas);
    view.current = canvas;
    const arrangement = ARRANGEMENTS[layout]({ rows, around }, arc);
    const screens = createDomScreens(
      under,
      glasses.map((entry) => entry.glass),
      arrangement.places,
      (seat, awake) =>
        setAsleep((current) => {
          const next = new Set(current);
          if (awake) next.delete(seat);
          else next.add(seat);
          return next;
        }),
    );
    const made = startStage(canvas, arrangement, screens, focus);
    stage.current = made;
    made.resize(canvas.clientWidth, canvas.clientHeight, window.devicePixelRatio * scale);
    return () => {
      stage.current = null;
      view.current = null;
      made.dispose();
      screens.dispose();
      canvas.remove();
      setAsleep(new Set());
    };
    // `scale` is read again by the resize below, `focus` by the look above.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [glasses, layout, rows, around, arc]);

  // Into or out of a focus, the camera travels; the scene stays as it is. While it travels, and a moment
  // after, a phone that changes app shows the new one at once: every phone sliding to another app during
  // the camera's own move was a second motion over the first, and most of the stall.
  const [travelling, setTravelling] = useState(false);
  useEffect(() => {
    stage.current?.look(focus);
    const start = window.setTimeout(() => setTravelling(true), 0);
    const rest = window.setTimeout(() => setTravelling(false), SETTLE_MS);
    return () => {
      window.clearTimeout(start);
      window.clearTimeout(rest);
    };
  }, [focus]);

  useEffect(() => {
    const canvas = view.current;
    if (canvas) stage.current?.resize(canvas.clientWidth, canvas.clientHeight, window.devicePixelRatio * scale);
  }, [width, height, scale]);

  return (
    <div className={styles.space}>
      <div ref={layer} className={styles.screens} aria-hidden="true" />
      <div ref={picture} className={styles.picture} />
      {glasses.map(({ phone }, seat) => createPortal(<SeatPhone awake={!asleep.has(seat)} phone={{ ...seatOf(props, seat), width: PHONE_FRAME.width, reducedMotion: props.reducedMotion || travelling }} />, phone, seat))}
    </div>
  );
}

export default memo(SpaceFieldView);
