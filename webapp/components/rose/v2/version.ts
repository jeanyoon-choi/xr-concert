import type { ComponentType } from "react";

type Page = () => Promise<{ default: ComponentType }>;

// rose/v2 is self-contained in code: its song, clock, surfaces and phones
// live under this directory and import nothing from other experiments. It is
// a copy of v0 (v1, the staged version, was set aside) and shares v0's images
// (public/rose/v0).
export const roseV2 = {
  key: "v2",
  // The phones are the default view.
  load: (() => import("./phones")) as Page,
  interfaces: [
    { key: "phones", load: (() => import("./phones")) as Page },
  ],
} as const;
