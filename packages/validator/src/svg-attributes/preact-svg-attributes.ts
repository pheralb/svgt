import { positionAt, type Diagnostic } from "../utils/diagnostics";
import {
  PREACT_SVG_ATTRIBUTES,
  PREACT_SVG_ELEMENTS,
} from "../generated/preact-svg-attributes";
import { suggest } from "../suggest";
import { isDataOrAria, isUncheckedName, jsxElements } from "./jsx";

/**
 * Preact declares both spellings of SVG attributes (`strokeWidth` and
 * `stroke-width`, `class` and `className`), so either is valid.
 *
 * `program`: the AST returned by oxc-parser for `code`.
 */
export const checkPreactSvgAttributes = (
  program: object,
  code: string,
): Diagnostic[] => {
  const diagnostics: Diagnostic[] = [];

  for (const { name: element, attributes } of jsxElements(program)) {
    const propsType = PREACT_SVG_ELEMENTS.get(element);
    if (!propsType) continue;

    for (const { name, offset } of attributes) {
      if (PREACT_SVG_ATTRIBUTES.has(name) || isDataOrAria(name)) continue;
      const suggestion = suggest(name, PREACT_SVG_ATTRIBUTES);
      const hint = suggestion ? ` Did you mean '${suggestion}'?` : "";

      diagnostics.push(
        isUncheckedName(name)
          ? // Allowed by TypeScript, but Preact sets it as is:
            {
              message: `Unknown SVG attribute '${name}' on <${element}>: browsers ignore it.${hint}`,
              category: "warning",
              code: "svg-attribute",
              ...positionAt(code, offset),
            }
          : {
              message: `Property '${name}' does not exist on <${element}> (${propsType}).${hint}`,
              category: "error",
              code: "svg-attribute",
              ...positionAt(code, offset),
            },
      );
    }
  }

  return diagnostics;
};
