// How many phones there are, as a formation: rings (or rows) of so many
// phones each. The options control's "Phones" offers these; change the list to
// change what is offered.

export type Formation = {
  /** Rings, one above another (rows, on the grid). */
  readonly rows: number;
  /** Phones in a ring (in a row). */
  readonly around: number;
};

export const FORMATIONS: readonly Formation[] = [
  { rows: 3, around: 8 },
  { rows: 2, around: 12 },
  { rows: 1, around: 24 },
];

export const DEFAULT_FORMATION = FORMATIONS[1]!;

/** "2×12", as the options control writes it; "2x12" in the address. */
export const formationLabel = (formation: Formation) => `${formation.rows}×${formation.around}`;
export const formationKey = (formation: Formation) => `${formation.rows}x${formation.around}`;
export const phoneCount = (formation: Formation) => formation.rows * formation.around;
export const sameFormation = (a: Formation, b: Formation) => a.rows === b.rows && a.around === b.around;

/**
 * How much of a circle a ring takes, in degrees (the options control's
 * "Arc"): the whole of it, or an arc of it — the same phones on a wider
 * circle, so each turns less from its neighbour.
 */
export const ARCS = [360, 180, 120] as const;
export type Arc = (typeof ARCS)[number];
export const DEFAULT_ARC: Arc = 120;

/**
 * The seat nearest the opening view: the one a focus fills the picture with (space/stage.ts finds the same
 * phone from the arrangement itself). On an arc it is the middle of the upper ring; on a whole circle, its
 * first phone.
 */
export const frontSeat = (formation: Formation, arc: Arc) => (arc >= 360 ? 0 : Math.floor((formation.around - 1) / 2));
