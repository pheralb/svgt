import type {
  DiagnosticSeverity,
  initialize,
  parse as parseAstro,
  transform,
} from "@astrojs/compiler/types";
import type { Tool } from "../generated/versions";

import astroWasmUrl from "@astrojs/compiler/astro.wasm?url";

import { parse, result, safe } from "../utils/shared";
import { positionAt, type Diagnostic } from "../utils/diagnostics";
import {
  astroElements,
  checkSvgAttributes,
} from "../svg-attributes/svg-attributes";

interface AstroCompiler {
  initialize: typeof initialize;
  transform: typeof transform;
  parse: typeof parseAstro;
}

const patchGoProcessShim = () => {
  const shim = (globalThis as { process?: { cwd?: () => string } }).process;
  if (!shim?.cwd) return;
  try {
    shim.cwd();
  } catch {
    shim.cwd = () => "/";
  }
};

let astro: Promise<AstroCompiler> | undefined;
const loadAstro = () =>
  (astro ??= (
    import("@astrojs/compiler") as Promise<unknown> as Promise<AstroCompiler>
  ).then(async (module) => {
    patchGoProcessShim();
    await module.initialize({ wasmURL: astroWasmUrl });
    return module;
  }));

const CATEGORIES: Partial<Record<DiagnosticSeverity, Diagnostic["category"]>> =
  {
    [1 as DiagnosticSeverity.Error]: "error",
    [2 as DiagnosticSeverity.Warning]: "warning",
    [3 as DiagnosticSeverity.Information]: "message",
    [4 as DiagnosticSeverity.Hint]: "suggestion",
  };

const mapToSource = async (
  map: string,
  compiled: string,
  offset: number,
): Promise<{ line: number; column: number } | undefined> => {
  const { TraceMap, originalPositionFor } =
    await import("@jridgewell/trace-mapping");
  const { line, column } = positionAt(compiled, offset);
  // trace-mapping: 1-based lines, 0-based columns.
  const original = originalPositionFor(new TraceMap(map), {
    line,
    column: column - 1,
  });
  return original.line === null
    ? undefined
    : { line: original.line, column: original.column + 1 };
};

export const validateAstro = safe(["@astrojs/compiler"], async (code) => {
  const tools: Tool[] = ["@astrojs/compiler", "oxc-parser"];
  const compiler = await loadAstro();
  const output = await compiler.transform(code, {
    filename: "Component.astro",
    sourcemap: "external",
  });
  const diagnostics = output.diagnostics.map(
    ({ severity, text, code: diagnosticCode, location }): Diagnostic => ({
      message: text,
      category: CATEGORIES[severity] ?? "message",
      code: String(diagnosticCode),
      line: location.line,
      column: location.column,
    }),
  );
  if (diagnostics.some(({ category }) => category === "error")) {
    return result(tools, diagnostics);
  }

  // Frontmatter may contain TypeScript, so always parse as TS:
  const { errors } = await parse(output.code, "astro.ts");
  const compiled = await Promise.all(
    errors.map(async ({ message, offset }): Promise<Diagnostic> => {
      const position =
        offset === undefined
          ? undefined
          : await mapToSource(output.map, output.code, offset);
      return position
        ? { message, category: "error", ...position }
        : { message: `Compiled output: ${message}`, category: "error" };
    }),
  );
  if (compiled.length) return result(tools, [...diagnostics, ...compiled]);

  const { ast } = await compiler.parse(code, { position: true });
  return result(
    [...tools, "svelte/elements"],
    [...diagnostics, ...checkSvgAttributes(astroElements(ast), code)],
  );
});
