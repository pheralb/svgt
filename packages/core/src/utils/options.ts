import { parseSvg, type SvgElement } from "../parser";
import { applyCustomizers, type CustomizerOptions } from "../customizers";

import type {
  Framework,
  TypeScriptAgnosticFramework,
} from "../frameworks/index";

import { toPascalCase } from "./case";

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

/** The options each framework accepts. */
export type FrameworkOptions<F extends Framework> =
  F extends TypeScriptAgnosticFramework
    ? BaseTransformOptions
    : TransformOptions;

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
