import type { InferSchema, ToolMetadata } from "xmcp";

import {
  componentSchema,
  createRenderer,
  errorMessage,
  FRAMEWORK_LIST,
  toolError,
} from "../functions/options";

import { z } from "zod";
import { readOnly } from "../functions/annotations";

export const schema = {
  svg: z.string().min(1).describe("The SVG markup to transform."),
  name: z
    .string()
    .optional()
    .describe(
      'Component name, converted to PascalCase. Defaults to "SvgIcon".',
    ),
  ...componentSchema,
};

export const metadata: ToolMetadata = {
  name: "transform-svg",
  description: `Transform SVG markup into a component for ${FRAMEWORK_LIST}. For .svg files on disk, use transform-svg-files.`,
  annotations: readOnly("Transform SVG into a component"),
};

export default function transformSvg({
  svg,
  name = "SvgIcon",
  ...options
}: InferSchema<typeof schema>) {
  try {
    const renderer = createRenderer(options);
    const code = renderer.render(svg, name);
    const header = [`File: ${renderer.fileName(name)}`, ...renderer.notes];
    return `${header.join("\n")}\n\n${renderer.fence(code)}`;
  } catch (error) {
    return toolError(errorMessage(error));
  }
}
