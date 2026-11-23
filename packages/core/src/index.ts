import type { Framework, TransformOptions } from "./utils/options";

import { transform as vue } from "./frameworks/vue";
import { transform as react } from "./frameworks/react";
import { transform as astro } from "./frameworks/astro";
import { transform as svelte } from "./frameworks/svelte";
import { transform as angular } from "./frameworks/angular";
import { transform as webComponents } from "./frameworks/web-components";

const transformers: Record<
  Framework,
  (svg: string, options?: TransformOptions) => string
> = { react, svelte, vue, angular, astro, "web-components": webComponents };

/**
 * Transform an SVG string into a component for the given framework.
 * To bundle a single framework, import from `@svgt/core/<framework>` instead.
 */
export const transform = (
  svg: string,
  framework: Framework,
  options?: TransformOptions,
): string => {
  const transformer = transformers[framework];
  if (!transformer) throw new Error(`[svgt] Unknown framework "${framework}"`);
  return transformer(svg, options);
};

export type {
  Framework,
  OutputOptions,
  TransformOptions,
} from "./utils/options";
