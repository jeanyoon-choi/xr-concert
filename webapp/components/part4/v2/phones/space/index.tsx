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
  const { width, height, phones, layout, reducedMotion } = props;
  const { scale } = useSurface();
  const view = useRef<HTMLCanvasElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const stage = useRef<Stage | null>(null);
  const glasses = useMemo(() => Array.from({ length: phones }, makeGlass), [phones]);
  const [asleep, setAsleep] = useState<ReadonlySet<number>>(new Set());

  useEffect(() => {
    const canvas = view.current;
    const under = layer.current;
    if (!canvas || !under) return;
    const arrangement = ARRANGEMENTS[layout](glasses.length);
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
    const made = startStage(canvas, arrangement, screens, reducedMotion);
    stage.current = made;
    made.resize(canvas.clientWidth, canvas.clientHeight, window.devicePixelRatio * scale);
    return () => {
      stage.current = null;
      made.dispose();
      screens.dispose();
      setAsleep(new Set());
    };
    // `scale` is read again by the resize below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [glasses, layout, reducedMotion]);

  useEffect(() => {
    const canvas = view.current;
    if (canvas) stage.current?.resize(canvas.clientWidth, canvas.clientHeight, window.devicePixelRatio * scale);
  }, [width, height, scale]);

  return (
    <div className={styles.space}>
      <div ref={layer} className={styles.screens} aria-hidden="true" />
      <canvas ref={view} className={styles.view} />
      {glasses.map(({ phone }, seat) => createPortal(<SeatPhone awake={!asleep.has(seat)} phone={{ ...seatOf(props, seat), width: PHONE_FRAME.width }} />, phone, seat))}
    </div>
  );
}

export default memo(SpaceFieldView);
