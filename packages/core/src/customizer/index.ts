import type { SvgElement } from "../parser";
import type { Customizer, CustomizerValue } from "./types";

import { removeDimensions } from "./remove-dimensions";

export interface Customizers {
  removeDimensions: Customizer<boolean>;
}

export const customizers: Customizers = {
  removeDimensions,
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
    if (value === undefined || value === false) continue;
    (customizers[key] as Customizer<typeof value>)(root, value);
  }
};

export type { Customizer, CustomizerValue } from "./types";
