import { parseSvg, type SvgElement } from "../parser";
import { applyCustomizers, type CustomizerOptions } from "../customizers";

import type {
  Framework,
  TypeScriptAgnosticFramework,
} from "../frameworks/index";

import { toPascalCase } from "./case";

/**
 * How a React, Preact, Solid or Web Components component is exported:
 * `"default"` (`export default SvgIcon;`) or `"directly"` (`export const SvgIcon = ...`, `export class SvgIcon ...`).
 */
export type ExportType = "default" | "directly";

const EXPORT_TYPES: readonly ExportType[] = ["default", "directly"];

/** What the generated component looks like: its name, export and the customizers. */
export interface OutputOptions extends CustomizerOptions {
  /** Component name. Converted to PascalCase. @default "SvgIcon" */
  name?: string;
  /** How the component is exported. Only React, Preact, Solid and Web Components use it. @default "default" */
  exportType?: ExportType;
}

/**
 * Runs on the SVG string before it's transformed.
 */
export type PreTransform = (svg: string) => string;

/** Options shared by every framework. */
export interface BaseTransformOptions {
  /** Component name and customizers. */
  output?: OutputOptions;
  /** Runs on the SVG string before it's transformed. */
  preTransform?: PreTransform;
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
  exportType: ExportType;
  /** The parsed SVG, with the customizers already applied. */
  root: SvgElement;
}

const runPreTransform = (svg: string, preTransform?: PreTransform): string => {
  if (!preTransform) return svg;
  let result: unknown;
  try {
    result = preTransform(svg);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    throw new Error(`[svgt] preTransform failed: ${message}`, { cause: error });
  }
  if (typeof result !== "string") {
    const got = result instanceof Promise ? "a Promise" : typeof result;
    throw new Error(`[svgt] preTransform must return a string, got ${got}`);
  }
  return result;
};

export const resolveOptions = (
  svg: string,
  options: TransformOptions = {},
): ResolvedOptions => {
  const {
    name = "SvgIcon",
    exportType = "default",
    expandProps = "end",
    ...customizerOptions
  } = options.output ?? {};
  if (!EXPORT_TYPES.includes(exportType)) {
    throw new Error(
      `[svgt] Invalid exportType: ${JSON.stringify(exportType)}. Use "default" or "directly".`,
    );
  }
  const root = parseSvg(runPreTransform(svg, options.preTransform));
  applyCustomizers(root, { ...customizerOptions, expandProps });
  return {
    root,
    name: toPascalCase(name),
    typescript: options.typescript ?? true,
    exportType,
  };
};
