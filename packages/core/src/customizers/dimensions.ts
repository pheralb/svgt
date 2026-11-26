import type { Customizer } from "./types";

const DIMENSIONS = new Set(["width", "height"]);

/**
 * Keeps the `width` and `height` attributes of the root `<svg>`.
 * With `false`, removes them, so the size comes from CSS and the `viewBox`.
 */
export const dimensions: Customizer<boolean> = (root, keep) => {
  if (keep) return;
  root.attributes = root.attributes.filter(({ name }) => !DIMENSIONS.has(name));
};
