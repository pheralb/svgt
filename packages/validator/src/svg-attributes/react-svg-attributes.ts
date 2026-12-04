import { positionAt, type Diagnostic } from "../utils/diagnostics";
import {
  REACT_SVG_ATTRIBUTES,
  REACT_SVG_ELEMENTS,
} from "../generated/react-svg-attributes";
import { suggest } from "../suggest";
import { camelCase, isDataOrAria, isUncheckedName, jsxElements } from "./jsx";

/** `program`: the AST returned by oxc-parser for `code`. */
export const checkReactSvgAttributes = (
  program: object,
  code: string,
): Diagnostic[] => {
  const diagnostics: Diagnostic[] = [];

  for (const { name: element, attributes } of jsxElements(program)) {
    const propsType = REACT_SVG_ELEMENTS.get(element);
    if (!propsType) continue;

    for (const { name, offset } of attributes) {
      if (REACT_SVG_ATTRIBUTES.has(name)) continue;
      const position = positionAt(code, offset);

      if (isUncheckedName(name)) {
        // Allowed by TypeScript, but React expects the camelCase prop:
        const camel = camelCase(name);
        if (!isDataOrAria(name) && REACT_SVG_ATTRIBUTES.has(camel)) {
          diagnostics.push({
            message: `React expects '${camel}' instead of '${name}' on <${element}>.`,
            category: "warning",
            code: "svg-attribute-case",
            ...position,
          });
        }
        continue;
      }

      const suggestion = suggest(name, REACT_SVG_ATTRIBUTES);
      diagnostics.push({
        message:
          `Property '${name}' does not exist on <${element}> (${propsType}).` +
          (suggestion ? ` Did you mean '${suggestion}'?` : ""),
        category: "error",
        code: "svg-attribute",
        ...position,
      });
    }
  }

  return diagnostics;
};
