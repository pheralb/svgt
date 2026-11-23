import { TOOL_VERSIONS, type Tool } from "../generated/versions";
import { positionAt, type Diagnostic } from "./diagnostics";
import {
  checkSvgAttributes,
  templateLiteralElements,
  vueElements,
  type MarkupElement,
} from "../svg-attributes/svg-attributes";

export interface ToolVersion {
  name: string;
  version: string;
}

export interface Validation {
  validator: string;
  tools: ToolVersion[];
  valid: boolean;
  diagnostics: Diagnostic[];
}

export type Validator = (
  code: string,
  typescript: boolean,
) => Promise<Validation>;

export const result = (
  tools: Tool[],
  diagnostics: Diagnostic[],
): Validation => ({
  validator: tools.join(" + "),
  tools: tools.map((name) => ({ name, version: TOOL_VERSIONS[name] })),
  valid: !diagnostics.some(({ category }) => category === "error"),
  diagnostics,
});

const errorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error);

export const safe =
  (tools: Tool[], run: Validator): Validator =>
  async (code, typescript) => {
    try {
      return await run(code, typescript);
    } catch (error) {
      return result(tools, [
        { message: errorMessage(error), category: "error" },
      ]);
    }
  };

export const parse = async (code: string, filename: string) => {
  const { parseSync } = await import("oxc-parser");
  const { program, errors } = parseSync(filename, code);
  return {
    program,
    errors: errors.map(({ message, labels }) => ({
      message,
      offset: labels[0]?.start,
    })),
  };
};

type ParseError = Awaited<ReturnType<typeof parse>>["errors"][number];

export const syntaxDiagnostics = (
  code: string,
  errors: ParseError[],
): Diagnostic[] =>
  errors.map(({ message, offset }) => ({
    message,
    category: "error",
    ...(offset === undefined ? {} : positionAt(code, offset)),
  }));

const parseHtml = async (): Promise<(html: string) => MarkupElement[]> => {
  const { parse: parseSfc } = await import("@vue/compiler-sfc");
  const open = "<template>";
  return (html) => {
    const { descriptor } = parseSfc(`${open}${html}</template>`);
    return descriptor.template
      ? vueElements(descriptor.template.ast, -open.length)
      : [];
  };
};

export const markupInScriptValidator =
  (extensions: { typescript: string; javascript: string }): Validator =>
  async (code, typescript) => {
    const extension = typescript
      ? extensions.typescript
      : extensions.javascript;
    const { program, errors } = await parse(code, `component.${extension}`);
    if (errors.length) {
      return result(["oxc-parser"], syntaxDiagnostics(code, errors));
    }

    const elements = templateLiteralElements(program, code, await parseHtml());
    return result(
      ["oxc-parser", "svelte/elements"],
      checkSvgAttributes(elements, code),
    );
  };
