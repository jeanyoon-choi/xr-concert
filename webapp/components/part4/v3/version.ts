import type { ComponentType } from "react";

type Page = () => Promise<{ default: ComponentType }>;

// part4/v3 is self-contained in code: its song, clock, surfaces and phones
// live under this directory and import nothing from other experiments. It is
// a copy of v2 with a sequence laid over it (phones/sequence), and is 3D
// first: the 2D layout is kept for now and may go. It shares v0's images
// (public/part4/v0) and v2's fonts (public/part4/v2/fonts).
export const part4V3 = {
  key: "v3",
  // The phones are the default view.
  load: (() => import("./phones")) as Page,
  interfaces: [
    { key: "phones", load: (() => import("./phones")) as Page },
  ],
} as const;
