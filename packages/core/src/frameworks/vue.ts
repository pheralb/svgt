import { printSvg } from "../printer";
import { resolveOptions, type BaseTransformOptions } from "../utils/options";
import { bracedTemplate, RAW_TEXT_ELEMENTS, walk } from "../utils/template";

/**
 * Convert an SVG string into a Vue single-file component.
 */
export const transform = (
  svg: string,
  options?: BaseTransformOptions,
): string => {
  const { root } = resolveOptions(svg, options);
  walk(root, (element) => {
    if (RAW_TEXT_ELEMENTS.has(element.name)) {
      element.attributes.unshift({ name: "is", value: element.name });
      element.name = "component";
    }
  });
  const markup = printSvg(root, { ...bracedTemplate(), indent: 1 });
  return `<template>\n${markup}\n</template>\n`;
};

export type { BaseTransformOptions as TransformOptions } from "../utils/options";
