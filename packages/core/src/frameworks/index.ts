import { toKebabCase, toPascalCase } from "../utils/case";

export type Framework =
  "react" | "svelte" | "vue" | "angular" | "astro" | "web-components";

/** Frameworks whose output does not depend on the `typescript` option. */
export type TypeScriptAgnosticFramework = "angular" | "vue";

export interface FrameworkInfo<F extends Framework = Framework> {
  /** Display name, such as `"Web Components"`. */
  label: string;
  /** Whether `transform()` accepts the `typescript` option. */
  typescriptOption: F extends TypeScriptAgnosticFramework ? false : true;
  /** File name for a component, following the framework's convention. */
  fileName: (name: string, typescript: boolean) => string;
}

export const FRAMEWORKS: { readonly [F in Framework]: FrameworkInfo<F> } = {
  react: {
    label: "React",
    typescriptOption: true,
    fileName: (name, typescript) => `${name}.${typescript ? "tsx" : "jsx"}`,
  },
  svelte: {
    label: "Svelte",
    typescriptOption: true,
    fileName: (name) => `${name}.svelte`,
  },
  vue: {
    label: "Vue",
    typescriptOption: false,
    fileName: (name) => `${name}.vue`,
  },
  angular: {
    label: "Angular",
    typescriptOption: false,
    fileName: (name) => `${toKebabCase(name)}.component.ts`,
  },
  astro: {
    label: "Astro",
    typescriptOption: true,
    fileName: (name) => `${name}.astro`,
  },
  "web-components": {
    label: "Web Components",
    typescriptOption: true,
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
