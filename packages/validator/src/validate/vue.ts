import type { Diagnostic } from "../utils/diagnostics";
import type { Tool } from "../generated/versions";

import {
  checkSvgAttributes,
  vueElements,
} from "../svg-attributes/svg-attributes";
import { result, safe } from "../utils/shared";

interface VueError {
  message: string;
  code?: number | string;
  loc?: { start: { line: number; column: number } };
}

const fromVue = (error: unknown): Diagnostic => {
  const { message, code, loc } = error as VueError;
  return {
    message,
    category: "error",
    ...(code === undefined ? {} : { code: String(code) }),
    ...(loc ? { line: loc.start.line, column: loc.start.column } : {}),
  };
};

export const validateVue = safe(["@vue/compiler-sfc"], async (code) => {
  const { parse, compileTemplate } = await import("@vue/compiler-sfc");
  const tools: Tool[] = ["@vue/compiler-sfc"];
  const filename = "Component.vue";

  const { descriptor, errors } = parse(code, { filename });
  if (errors.length) return result(tools, errors.map(fromVue));
  if (!descriptor.template) {
    return result(tools, [
      { message: "Missing <template> block", category: "error" },
    ]);
  }

  const offset = descriptor.template.loc.start.line - 1;
  const template = compileTemplate({
    id: "svgt",
    filename,
    source: descriptor.template.content,
    ast: descriptor.template.ast,
  });
  const errorsAndTips = [
    ...template.errors.map((error) => {
      const diagnostic = fromVue(error);
      if (diagnostic.line !== undefined) diagnostic.line += offset;
      return diagnostic;
    }),
    ...template.tips.map((message): Diagnostic => ({
      message,
      category: "suggestion",
    })),
  ];
  if (template.errors.length) return result(tools, errorsAndTips);

  const elements = vueElements(descriptor.template.ast);
  return result(
    [...tools, "svelte/elements"],
    [...errorsAndTips, ...checkSvgAttributes(elements, code)],
  );
});
