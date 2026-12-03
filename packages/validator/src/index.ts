import type { Framework } from "@svgt/core";
import type { Validation, Validator } from "./utils/shared";

import { validateVue } from "./validate/vue";
import { validateReact } from "./validate/react";
import { validateSolid } from "./validate/solid";
import { validateAstro } from "./validate/astro";
import { validatePreact } from "./validate/preact";
import { validateSvelte } from "./validate/svelte";
import { validateAngular } from "./validate/angular";
import { validateWebComponents } from "./validate/web-components";

export type { Diagnostic, DiagnosticCategory } from "./utils/diagnostics";
export type { ToolVersion, Validation } from "./utils/shared";

const validators: Record<Framework, Validator> = {
  react: validateReact,
  preact: validatePreact,
  solid: validateSolid,
  svelte: validateSvelte,
  vue: validateVue,
  angular: validateAngular,
  astro: validateAstro,
  "web-components": validateWebComponents,
};

export const validate = (
  code: string,
  framework: Framework,
  typescript: boolean,
): Promise<Validation> => validators[framework](code, typescript);
