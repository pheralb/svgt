import { positionAt, type Diagnostic } from "../utils/diagnostics";
import {
  SOLID_SVG_ATTRIBUTES,
  SOLID_SVG_ELEMENT_ATTRIBUTES,
  SOLID_SVG_ELEMENTS,
  SOLID_SVG_SHARED_ATTRIBUTES,
} from "../generated/solid-svg-attributes";
import { suggest } from "../suggest";
import { isDataOrAria, isUncheckedName, jsxElements, kebabCase } from "./jsx";

/**
 * React names that Solid spells as in HTML/SVG. Solid sets JSX attributes
 * as written, so `className` or `strokeWidth` would not work.
 */
const SOLID_NAMES: Readonly<Record<string, string>> = {
  className: "class",
  htmlFor: "for",
  "xlink:href": "href",
};

const accepts = (element: string, name: string): boolean =>
  SOLID_SVG_SHARED_ATTRIBUTES.has(name) ||
  (SOLID_SVG_ELEMENT_ATTRIBUTES.get(element)?.has(name) ?? false);

/** Every prop name `element` accepts. */
const elementAttributes = (element: string): string[] => [
  ...SOLID_SVG_SHARED_ATTRIBUTES,
  ...(SOLID_SVG_ELEMENT_ATTRIBUTES.get(element) ?? []),
];

/** The name Solid expects instead of a React-style `name`, if any. */
const solidName = (element: string, name: string): string | undefined => {
  const candidate = SOLID_NAMES[name] ?? kebabCase(name);
  return candidate !== name && accepts(element, candidate)
    ? candidate
    : undefined;
};

/**
 * Solid types each SVG element on its own (`CircleSVGAttributes`,
 * `PathSVGAttributes`), with attribute names as in SVG: `class`,
 * `stroke-width`, `viewBox`.
 *
 * `program`: the AST returned by oxc-parser for `code`.
 */
export const checkSolidSvgAttributes = (
  program: object,
  code: string,
): Diagnostic[] => {
  const diagnostics: Diagnostic[] = [];

  for (const { name: element, attributes } of jsxElements(program)) {
    const propsType = SOLID_SVG_ELEMENTS.get(element);
    if (!propsType) continue;

    for (const { name, offset } of attributes) {
      // `prop:*` sets a DOM property instead of an attribute:
      if (name.startsWith("prop:") || accepts(element, name)) continue;
      if (isDataOrAria(name)) continue;
      const position = positionAt(code, offset);

      if (isUncheckedName(name)) {
        // Allowed by TypeScript; declared for other SVG elements or unknown:
        if (SOLID_SVG_ATTRIBUTES.has(name)) continue;
        const suggestion = suggest(name, SOLID_SVG_ATTRIBUTES);
        diagnostics.push({
          message:
            `Unknown SVG attribute '${name}' on <${element}>: browsers ignore it.` +
            (suggestion ? ` Did you mean '${suggestion}'?` : ""),
          category: "warning",
          code: "svg-attribute",
          ...position,
        });
        continue;
      }

      const expected = solidName(element, name);
      if (expected) {
        diagnostics.push({
          message: `Solid expects '${expected}' instead of '${name}' on <${element}>.`,
          category: "error",
          code: "svg-attribute-case",
          ...position,
        });
        continue;
      }

      const suggestion = suggest(name, elementAttributes(element));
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
