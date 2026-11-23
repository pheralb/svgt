import { parseSvg, type SvgElement } from "../parser";
import { applyCustomizers, type CustomizerOptions } from "../customizer";

import { toPascalCase } from "./case";

export type Framework =
  "react" | "svelte" | "vue" | "angular" | "astro" | "web-components";

/** What the generated component looks like: its name and the customizers. */
export interface OutputOptions extends CustomizerOptions {
  /** Component name. Converted to PascalCase. @default "SvgIcon" */
  name?: string;
}

/** Options shared by every framework. */
export interface BaseTransformOptions {
  /** Component name and customizers. */
  output?: OutputOptions;
}

/** Options for frameworks that can emit either TypeScript or JavaScript. */
export interface TransformOptions extends BaseTransformOptions {
  /** Use TypeScript. @default true */
  typescript?: boolean;
}

/** Frameworks whose output does not depend on the `typescript` option. */
type TypeScriptAgnosticFramework = "angular" | "vue";

/** The options each framework accepts. */
export type FrameworkOptions<F extends Framework> =
  F extends TypeScriptAgnosticFramework ? BaseTransformOptions : TransformOptions;

export interface ResolvedOptions {
  name: string;
  typescript: boolean;
  /** The parsed SVG, with the customizers already applied. */
  root: SvgElement;
}

export const resolveOptions = (
  svg: string,
  options: TransformOptions = {},
): ResolvedOptions => {
  const { name = "SvgIcon", ...customizerOptions } = options.output ?? {};
  const root = parseSvg(svg);
  applyCustomizers(root, customizerOptions);
  return {
    root,
    name: toPascalCase(name),
    typescript: options.typescript ?? true,
  };
};
