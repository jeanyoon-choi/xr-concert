// The 3D layouts. Add one by naming it here and giving it an arrangement in arrange.ts.

export const SPACE_LAYOUTS = [
  { id: "cylinder", label: "Cylinder" },
  { id: "cylinder-in", label: "Cylinder, inside" },
  { id: "sphere", label: "Sphere" },
] as const;

export type SpaceLayout = (typeof SPACE_LAYOUTS)[number]["id"];
