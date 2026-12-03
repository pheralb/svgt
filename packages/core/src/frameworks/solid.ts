import type { SvgAttribute, SvgElement } from "../parser";

import { printSvg } from "../printer";
import { hasPropsSpread } from "../customizers/expand-props";

import { resolveOptions, type TransformOptions } from "../utils/options";
import { jsxAttribute, jsxComponent, jsxText, renameTo } from "../utils/jsx";

const solidAttributeName = (
  name: string,
  element: SvgElement,
): string | null => {
  if (name === "xlink:href") return renameTo("href", element);
  if (name === "xml:lang") return renameTo("lang", element);
  if (/^(xlink|xml|xmlns):/.test(name)) return null;
  return name;
};

const solidAttribute = (
  { name, value }: SvgAttribute,
  element: SvgElement,
): string | null => {
  const prop = solidAttributeName(name, element);
  return prop === null ? null : jsxAttribute(prop, value);
};

/** Convert an SVG string into a Solid component. */
export const transform = (svg: string, options?: TransformOptions): string => {
  const { root, name, typescript, exportType } = resolveOptions(svg, options);
  const markup = printSvg(root, {
    attribute: solidAttribute,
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
        ? `props: ComponentProps<"svg">`
        : "props",
    imports:
      typescript && spread
        ? [`import type { ComponentProps } from "@solidjs/web";`]
        : [],
    exportType,
  });
};

export type { TransformOptions } from "../utils/options";
