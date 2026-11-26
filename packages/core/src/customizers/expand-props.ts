import type { Customizer } from "./types";
import type { SvgAttribute, SvgElement } from "../parser";

export type ExpandProps = "start" | "end" | false;

export const EXPAND_PROPS_VALUES: readonly ExpandProps[] = [
  "start",
  "end",
  false,
];

export const PROPS_SPREAD = "...props";

export const isPropsSpread = (attribute: SvgAttribute): boolean =>
  attribute.name === PROPS_SPREAD;

export const hasPropsSpread = (root: SvgElement): boolean =>
  root.attributes.some(isPropsSpread);

/**
 * Places the props spread before (`"start"`) or after (`"end"`) the attributes of the root `<svg>`.
 * With `"end"`, props passed to the component override the SVG's attributes; with `"start"`, the SVG's attributes win.
 */
export const expandProps: Customizer<ExpandProps> = (root, position) => {
  if (!EXPAND_PROPS_VALUES.includes(position)) {
    throw new Error(
      `[svgt] Invalid expandProps: ${JSON.stringify(position)}. Use "start", "end" or false.`,
    );
  }
  root.attributes = root.attributes.filter(
    (attribute) => !isPropsSpread(attribute),
  );
  if (position === false) return;
  const spread = { name: PROPS_SPREAD, value: "" };
  if (position === "start") root.attributes.unshift(spread);
  else root.attributes.push(spread);
};
