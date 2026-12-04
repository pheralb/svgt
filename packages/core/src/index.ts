import type { Framework } from "./frameworks/index";
import type { FrameworkOptions } from "./utils/options";

import { transform as vue } from "./frameworks/vue";
import { transform as react } from "./frameworks/react";
import { transform as solid } from "./frameworks/solid";
import { transform as astro } from "./frameworks/astro";
import { transform as preact } from "./frameworks/preact";
import { transform as svelte } from "./frameworks/svelte";
import { transform as angular } from "./frameworks/angular";
import { transform as webComponents } from "./frameworks/web-components";

const transformers: {
  [F in Framework]: (svg: string, options?: FrameworkOptions<F>) => string;
} = {
  react,
  preact,
  solid,
  svelte,
  vue,
  angular,
  astro,
  "web-components": webComponents,
};

/**
 * Transform an SVG string into a component for the given framework.
 * The `typescript` option is only accepted by frameworks it applies to.
 */
export const transform = <F extends Framework>(
  svg: string,
  framework: F,
  options?: FrameworkOptions<F>,
): string => {
  const transformer = transformers[framework] as
    ((svg: string, options?: FrameworkOptions<F>) => string) | undefined;
  if (!transformer) throw new Error(`[svgt] Unknown framework "${framework}"`);
  return transformer(svg, options);
};

export type { Framework } from "./frameworks/index";
export type { ExpandProps, SvgProps } from "./customizers/index";

export type {
  ExportType,
  PreTransform,
  OutputOptions,
  FrameworkOptions,
  TransformOptions,
  BaseTransformOptions,
} from "./utils/options";
