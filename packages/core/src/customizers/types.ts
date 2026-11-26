import type { SvgElement } from "../parser";

/**
 * Modifies the parsed SVG before it's printed for a framework.
 * `value` is what the user passed in `output` for this customizer.
 * It only runs when that value is set, so the default is to do nothing.
 */
export type Customizer<T> = (root: SvgElement, value: T) => void;

/** The `output` value type a customizer accepts. */
export type CustomizerValue<C> = C extends Customizer<infer T> ? T : never;
