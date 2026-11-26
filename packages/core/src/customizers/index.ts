import type { SvgElement } from "../parser";
import type { Customizer, CustomizerValue } from "./types";

import { dimensions } from "./dimensions";
import { svgProps, type SvgProps } from "./svg-props";
import { expandProps, type ExpandProps } from "./expand-props";

export interface Customizers {
  /** Keep `width` and `height` on the root `<svg>`. @default true */
  dimensions: Customizer<boolean>;
  /** Add, replace (string) or remove (`null`) attributes of the root `<svg>`. */
  svgProps: Customizer<SvgProps>;
  /** Spread the component's props at the `"start"` or `"end"` of the root `<svg>`, or not at all (`false`). @default "end" */
  expandProps: Customizer<ExpandProps>;
}

export const customizers: Customizers = {
  dimensions,
  svgProps,
  expandProps,
};

export type CustomizerOptions = {
  [K in keyof Customizers]?: CustomizerValue<Customizers[K]>;
};

export const applyCustomizers = (
  root: SvgElement,
  options: CustomizerOptions,
): void => {
  for (const key of Object.keys(customizers) as (keyof Customizers)[]) {
    const value = options[key];
    if (value === undefined) continue;
    (customizers[key] as Customizer<typeof value>)(root, value);
  }
};

export type { SvgProps } from "./svg-props";
export type { ExpandProps } from "./expand-props";
export type { Customizer, CustomizerValue } from "./types";
