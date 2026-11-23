import type { Diagnostic } from "../utils/diagnostics";

import {
  checkSvgAttributes,
  svelteElements,
} from "../svg-attributes/svg-attributes";
import { result, safe } from "../utils/shared";

interface SvelteDiagnostic {
  message: string;
  code?: string;
  start?: { line: number; column: number };
}

const fromSvelte = (
  { message, code, start }: SvelteDiagnostic,
  category: Diagnostic["category"],
): Diagnostic => ({
  message,
  category,
  ...(code === undefined ? {} : { code }),
  ...(start ? { line: start.line, column: start.column + 1 } : {}),
});

export const validateSvelte = safe(["svelte/compiler"], async (code) => {
  const { compile, parse } = await import("svelte/compiler");
  try {
    const { warnings } = compile(code, {
      filename: "Component.svelte",
      generate: "client",
    });
    const elements = svelteElements(parse(code, { modern: true }));
    return result(
      ["svelte/compiler", "svelte/elements"],
      [
        ...warnings.map((warning) => fromSvelte(warning, "warning")),
        ...checkSvgAttributes(elements, code),
      ],
    );
  } catch (error) {
    return result(
      ["svelte/compiler"],
      [fromSvelte(error as SvelteDiagnostic, "error")],
    );
  }
});
