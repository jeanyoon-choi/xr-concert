// Ported from experiments-jyc goldfishes pc/mobiles/1 (model/layout.ts),
// unchanged in method.

export const phoneConfig = {
  /** Outer frame size in pt; the glass inside is 390 × 844. */
  phoneWidth: 404,
  phoneHeight: 858,
  gapRatio: 0.035,
  outerMarginRatio: 0.025,
} as const;

/**
 * Largest uniform phone size whose grid fits the viewport. Rows and columns
 * follow the phone count and the screen's shape: fewer phones means fewer
 * rows and bigger phones. Ties go to the layout with fewer empty seats.
 */
export function fitPhoneGrid(width: number, height: number, count: number) {
  const aspect = phoneConfig.phoneWidth / phoneConfig.phoneHeight;
  const margin = Math.min(width, height) * phoneConfig.outerMarginRatio;
  const availableWidth = Math.max(0, width - margin * 2);
  const availableHeight = Math.max(0, height - margin * 2);
  let best = { columns: 1, rows: 1, width: 0, height: 0, gap: 0 };

  for (let columns = 1; columns <= Math.max(1, count); columns += 1) {
    const rows = Math.max(1, Math.ceil(count / columns));
    const phoneWidth = Math.min(
      availableWidth / (columns + (columns - 1) * phoneConfig.gapRatio),
      availableHeight / (rows / aspect + (rows - 1) * phoneConfig.gapRatio),
    );
    const empty = columns * rows - count;
    const bestEmpty = best.columns * best.rows - count;

    if (phoneWidth > best.width + 1e-6 || (Math.abs(phoneWidth - best.width) <= 1e-6 && empty < bestEmpty)) {
      best = { columns, rows, width: phoneWidth, height: phoneWidth / aspect, gap: phoneWidth * phoneConfig.gapRatio };
    }
  }

  return best;
}

/** How the field is laid out: whole phones fitted inside it, or bare screens covering it. */
export type FieldLayout = "phones" | "screens";

/** The band cut off the top of a bare screen, in phone points: where the status bar was. */
export const SCREEN_CUT_TOP = 54;
const BEZEL = 7;
const GLASS = { width: 390, height: 844 } as const;

export type FieldGrid = {
  readonly columns: number;
  /** Seats in the grid: the phone count, or as many screens as cover the field. */
  readonly seats: number;
  /** A seat's cell, in the points of the surface the grid sits on. */
  readonly cellWidth: number;
  readonly cellHeight: number;
  readonly gap: number;
  /** The width the phone frame is shown at; in "screens" only its glass shows. */
  readonly phoneWidth: number;
  /** Where the frame sits in its cell: 0, or shifted so the cell shows the glass below the cut. */
  readonly offsetX: number;
  readonly offsetY: number;
};

/**
 * The grid for a layout.
 * - "phones": `count` whole phones, the largest that fit (fitPhoneGrid).
 * - "screens" (after goldfishes pc/2d-mobiles/3 and /4): no phone, only its
 *   glass, edge to edge with no gap, at the scale `count` phones would have
 *   had. As many columns and rows as cover the field; what runs over is cut by
 *   its edge. So `count` sets the size, and the seats are more than `count`.
 */
export function fitField(layout: FieldLayout, width: number, height: number, count: number): FieldGrid {
  const fit = fitPhoneGrid(width, height, count);
  if (layout === "phones" || fit.width <= 0) {
    return { columns: fit.columns, seats: count, cellWidth: fit.width, cellHeight: fit.height, gap: fit.gap, phoneWidth: fit.width, offsetX: 0, offsetY: 0 };
  }
  const scale = fit.width / phoneConfig.phoneWidth;
  const cellWidth = GLASS.width * scale;
  const cellHeight = (GLASS.height - SCREEN_CUT_TOP) * scale;
  const columns = Math.max(1, Math.ceil(width / cellWidth - 1e-6));
  const rows = Math.max(1, Math.ceil(height / cellHeight - 1e-6));
  return {
    columns,
    seats: columns * rows,
    cellWidth,
    cellHeight,
    gap: 0,
    phoneWidth: fit.width,
    offsetX: -BEZEL * scale,
    offsetY: -(BEZEL + SCREEN_CUT_TOP) * scale,
  };
}
