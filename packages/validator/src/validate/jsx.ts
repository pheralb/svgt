import type { Validator } from "../utils/shared";
import type { Tool } from "../generated/versions";
import type { Diagnostic } from "../utils/diagnostics";

import { parse, result, safe, syntaxDiagnostics } from "../utils/shared";

/**
 * JSX frameworks (React, Preact, Solid): oxc-parser checks the syntax, then
 * `check` compares the SVG attributes with the framework's JSX types.
 */
export const jsxValidator = (
  types: Tool,
  check: (program: object, code: string) => Diagnostic[],
): Validator =>
  safe(["oxc-parser"], async (code, typescript) => {
    const filename = typescript ? "component.tsx" : "component.jsx";
    const { program, errors } = await parse(code, filename);
    if (errors.length) {
      return result(["oxc-parser"], syntaxDiagnostics(code, errors));
    }
    return result(["oxc-parser", types], check(program, code));
  });
