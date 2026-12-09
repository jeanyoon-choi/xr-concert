import { roseV0 } from "./v0/version";
import { roseV1 } from "./v1/version";
import { roseV2 } from "./v2/version";
import { roseV3 } from "./v3/version";

// Thin index only. Each version directory owns all of its own code.
export const roseVersions = [roseV0, roseV1, roseV2, roseV3] as const;

export type RoseVersion = (typeof roseVersions)[number];

export function findRoseVersion(key: string) {
  return roseVersions.find((version) => version.key === key);
}

export function findRosePage(version: RoseVersion, key: string) {
  return version.interfaces.find((entry) => entry.key === key);
}
