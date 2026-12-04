import type { SvgAttribute, SvgElement } from "../parser";

import { printSvg } from "../printer";
import { hasPropsSpread } from "../customizers/expand-props";

import { resolveOptions, type TransformOptions } from "../utils/options";
import { jsxAttribute, jsxComponent, jsxText, renameTo } from "../utils/jsx";

const preactAttributeName = (
  name: string,
  element: SvgElement,
): string | null => {
  if (name === "xlink:href") return renameTo("href", element);
  if (name === "xmlns:xlink") return null;
  return name;
};

const NUMERIC_ATTRIBUTES = new Set([
  "tabindex",
  "aria-colcount",
  "aria-colindex",
  "aria-colspan",
  "aria-level",
  "aria-posinset",
  "aria-rowcount",
  "aria-rowindex",
  "aria-rowspan",
  "aria-setsize",
  "aria-valuemax",
  "aria-valuemin",
  "aria-valuenow",
]);

const preactAttribute = (
  { name, value }: SvgAttribute,
  element: SvgElement,
): string | null => {
  const prop = preactAttributeName(name, element);
  if (prop === null) return null;
  if (NUMERIC_ATTRIBUTES.has(prop) && /^-?\d+(\.\d+)?$/.test(value)) {
    return `${prop}={${value}}`;
  }
  return jsxAttribute(prop, value);
};

/** Convert an SVG string into a Preact component. */
export const transform = (svg: string, options?: TransformOptions): string => {
  const { root, name, typescript, exportType } = resolveOptions(svg, options);
  const markup = printSvg(root, {
    attribute: preactAttribute,
    text: jsxText,
    spread: "{...props}",
    indent: 1,
  });

  const spread = hasPropsSpread(root);
  return jsxComponent({
    name,
    markup,
    params: !spread
      ? ""
      : typescript
        ? "props: SVGAttributes<SVGSVGElement>"
        : "props",
    imports:
      typescript && spread
        ? [`import type { SVGAttributes } from "preact";`]
        : [],
    exportType,
  });
};

export type { TransformOptions } from "../utils/options";
