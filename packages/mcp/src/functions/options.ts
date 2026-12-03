import { z } from "zod";
import { FRAMEWORK_IDS, FRAMEWORKS, fileName } from "@svgt/core/frameworks";
import { transform, type Framework, type TransformOptions } from "@svgt/core";

const listLabels = (
  ids: readonly Framework[],
  type: "conjunction" | "disjunction",
): string =>
  new Intl.ListFormat("en-GB", { type }).format(
    ids.map((id) => FRAMEWORKS[id].label),
  );

export const FRAMEWORK_LIST = listLabels(FRAMEWORK_IDS, "disjunction");

const TYPESCRIPT_AGNOSTIC = listLabels(
  FRAMEWORK_IDS.filter((id) => !FRAMEWORKS[id].typescriptOption),
  "conjunction",
);
const EXPORT_TYPE_LIST = listLabels(
  FRAMEWORK_IDS.filter((id) => FRAMEWORKS[id].exportTypeOption),
  "conjunction",
);
const EXPAND_PROPS_LIST = listLabels(
  FRAMEWORK_IDS.filter((id) => FRAMEWORKS[id].expandPropsOption),
  "conjunction",
);

const LANGUAGE: Record<Framework, (typescript: boolean) => string> = {
  react: (ts) => (ts ? "tsx" : "jsx"),
  preact: (ts) => (ts ? "tsx" : "jsx"),
  solid: (ts) => (ts ? "tsx" : "jsx"),
  svelte: () => "svelte",
  vue: () => "vue",
  angular: () => "ts",
  astro: () => "astro",
  "web-components": (ts) => (ts ? "ts" : "js"),
};

/** Options shared by every tool that generates components. */
export const componentSchema = {
  framework: z
    .enum(FRAMEWORK_IDS as [Framework, ...Framework[]])
    .describe("The framework to generate the component for."),
  typescript: z
    .boolean()
    .optional()
    .describe(
      `Generate TypeScript (true) or JavaScript (false). Defaults to true. ${TYPESCRIPT_AGNOSTIC} ignore it.`,
    ),
  exportType: z
    .enum(["default", "directly"])
    .optional()
    .describe(
      `How the component is exported: "default" or "directly" (named). Only ${EXPORT_TYPE_LIST} use it.`,
    ),
  dimensions: z
    .boolean()
    .optional()
    .describe("Keep width and height on the root <svg>. Defaults to true."),
  expandProps: z
    .enum(["start", "end", "none"])
    .optional()
    .describe(
      `Where to spread the component props on the root <svg>: "end" (props override the SVG attributes, default), "start" (SVG attributes win) or "none". Only ${EXPAND_PROPS_LIST} use it.`,
    ),
  svgProps: z
    .record(z.string(), z.string().nullable())
    .optional()
    .describe(
      "Attributes to add or replace on the root <svg>. A null value removes the attribute.",
    ),
};

type ComponentOptions = z.infer<z.ZodObject<typeof componentSchema>>;

export interface Renderer {
  notes: string[];
  fileName: (name: string) => string;
  fence: (code: string) => string;
  render: (svg: string, name: string) => string;
}

export const createRenderer = ({
  framework,
  typescript = true,
  exportType,
  dimensions,
  expandProps,
  svgProps,
}: ComponentOptions): Renderer => {
  const { label, typescriptOption, exportTypeOption, expandPropsOption } =
    FRAMEWORKS[framework];
  const ts = typescriptOption && typescript;

  const notes: string[] = [];
  if (exportType && !exportTypeOption) {
    notes.push(`exportType is ignored: ${label} has a single export style.`);
  }
  if (expandProps && expandProps !== "end" && !expandPropsOption) {
    notes.push(`expandProps is ignored: ${label} doesn't spread props.`);
  }
  if (!typescriptOption && !typescript) {
    notes.push(
      `typescript is ignored: ${label} output is the same either way.`,
    );
  }

  const output = {
    dimensions,
    svgProps,
    expandProps: !expandPropsOption
      ? undefined
      : expandProps === "none"
        ? (false as const)
        : expandProps,
    exportType: exportTypeOption ? exportType : undefined,
  };

  return {
    notes,
    fileName: (name) => fileName(framework, name, ts),
    fence: (code) =>
      `\`\`\`${LANGUAGE[framework](ts)}\n${code.trimEnd()}\n\`\`\``,
    render: (svg, name) => {
      const options: TransformOptions = { output: { ...output, name } };
      if (typescriptOption) options.typescript = typescript;
      return transform(svg, framework, options);
    },
  };
};

export const errorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

export const toolError = (text: string) => ({
  isError: true,
  content: [{ type: "text" as const, text }],
});
