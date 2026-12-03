import { toKebabCase, toPascalCase } from "../utils/case";

export type Framework =
  | "react"
  | "preact"
  | "solid"
  | "svelte"
  | "vue"
  | "angular"
  | "astro"
  | "web-components";

/** Frameworks whose output does not depend on the `typescript` option. */
export type TypeScriptAgnosticFramework = "angular" | "vue";

/** Frameworks whose output depends on the `exportType` option. */
export type ExportTypeFramework =
  "react" | "preact" | "solid" | "web-components";

/** Frameworks whose output depends on the `expandProps` option. */
export type ExpandPropsFramework =
  "react" | "preact" | "solid" | "svelte" | "astro";

export interface FrameworkInfo<F extends Framework = Framework> {
  /** Display name, such as `"Web Components"`. */
  label: string;
  /** Whether `transform()` accepts the `typescript` option. */
  typescriptOption: F extends TypeScriptAgnosticFramework ? false : true;
  /** Whether `transform()` uses the `output.exportType` option. */
  exportTypeOption: F extends ExportTypeFramework ? true : false;
  /** Whether `transform()` uses the `output.expandProps` option. */
  expandPropsOption: F extends ExpandPropsFramework ? true : false;
  /** File name for a component, following the framework's convention. */
  fileName: (name: string, typescript: boolean) => string;
}

export const FRAMEWORKS: { readonly [F in Framework]: FrameworkInfo<F> } = {
  react: {
    label: "React",
    typescriptOption: true,
    exportTypeOption: true,
    expandPropsOption: true,
    fileName: (name, typescript) => `${name}.${typescript ? "tsx" : "jsx"}`,
  },
  preact: {
    label: "Preact",
    typescriptOption: true,
    exportTypeOption: true,
    expandPropsOption: true,
    fileName: (name, typescript) => `${name}.${typescript ? "tsx" : "jsx"}`,
  },
  solid: {
    label: "Solid",
    typescriptOption: true,
    exportTypeOption: true,
    expandPropsOption: true,
    fileName: (name, typescript) => `${name}.${typescript ? "tsx" : "jsx"}`,
  },
  svelte: {
    label: "Svelte",
    typescriptOption: true,
    exportTypeOption: false,
    expandPropsOption: true,
    fileName: (name) => `${name}.svelte`,
  },
  vue: {
    label: "Vue",
    typescriptOption: false,
    exportTypeOption: false,
    expandPropsOption: false,
    fileName: (name) => `${name}.vue`,
  },
  angular: {
    label: "Angular",
    typescriptOption: false,
    exportTypeOption: false,
    expandPropsOption: false,
    fileName: (name) => `${toKebabCase(name)}.component.ts`,
  },
  astro: {
    label: "Astro",
    typescriptOption: true,
    exportTypeOption: false,
    expandPropsOption: true,
    fileName: (name) => `${name}.astro`,
  },
  "web-components": {
    label: "Web Components",
    typescriptOption: true,
    exportTypeOption: true,
    expandPropsOption: false,
    fileName: (name, typescript) =>
      `${toKebabCase(name)}.${typescript ? "ts" : "js"}`,
  },
};

export const FRAMEWORK_IDS: readonly Framework[] = Object.keys(
  FRAMEWORKS,
) as Framework[];

/**
 * File name for a component, following each framework's convention.
 * `name` is converted to PascalCase first, like `output.name` in `transform()`.
 */
export const fileName = (
  framework: Framework,
  name: string,
  typescript = true,
): string => FRAMEWORKS[framework].fileName(toPascalCase(name), typescript);
