import { printSvg } from "../printer";
import { hasPropsSpread } from "../customizers/expand-props";
import { resolveOptions, type TransformOptions } from "../utils/options";
import { bracedTemplate, RAW_TEXT_ELEMENTS, walk } from "../utils/template";

/** Convert an SVG string into an Astro component. */
export const transform = (svg: string, options?: TransformOptions): string => {
  const { root, typescript } = resolveOptions(svg, options);

  // Keep <style>/<script> untouched instead of letting Astro scope/bundle them.
  walk(root, (element) => {
    if (RAW_TEXT_ELEMENTS.has(element.name)) {
      element.attributes.push({ name: "is:inline", value: "" });
    }
  });

  const printer = bracedTemplate("{...props}");
  const markup = printSvg(root, {
    ...printer,
    attribute: (attribute, element) =>
      attribute.name === "is:inline"
        ? "is:inline"
        : printer.attribute(attribute, element),
  });

  // Without the spread there are no props to read, so no frontmatter.
  if (!hasPropsSpread(root)) return `${markup}\n`;

  const frontmatter = typescript
    ? `---
import type { HTMLAttributes } from "astro/types";

type Props = HTMLAttributes<"svg">;

const props = Astro.props;
---`
    : `---
const props = Astro.props;
---`;

  return `${frontmatter}\n\n${markup}\n`;
};

export type { TransformOptions } from "../utils/options";
