import type { SvgElement } from "../parser";
import type { Customizer, CustomizerValue } from "./types";

import { dimensions } from "./dimensions";

export interface Customizers {
  /** Keep `width` and `height` on the root `<svg>`. @default true */
  dimensions: Customizer<boolean>;
}

export const customizers: Customizers = {
  dimensions,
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

export type { Customizer, CustomizerValue } from "./types";
