import type { Customizer } from "./types";

const DIMENSIONS = new Set(["width", "height"]);

/**
 * Removes `width` and `height` from the root `<svg>`.
 */
export const removeDimensions: Customizer<boolean> = (root) => {
  root.attributes = root.attributes.filter(({ name }) => !DIMENSIONS.has(name));
};
