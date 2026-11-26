import { printSvg } from "../printer";
import { bracedTemplate } from "../utils/template";
import { hasPropsSpread } from "../customizers/expand-props";
import { resolveOptions, type TransformOptions } from "../utils/options";

/** Convert an SVG string into a Svelte 5 component. */
export const transform = (svg: string, options?: TransformOptions): string => {
  const { root, typescript } = resolveOptions(svg, options);
  const markup = printSvg(root, bracedTemplate("{...props}"));

  if (!hasPropsSpread(root)) return `${markup}\n`;

  const script = typescript
    ? `<script lang="ts">
  import type { SVGAttributes } from "svelte/elements";

  let props: SVGAttributes<SVGSVGElement> = $props();
</script>`
    : `<script>
  let props = $props();
</script>`;

  return `${script}\n\n${markup}\n`;
};

export type { TransformOptions } from "../utils/options";
