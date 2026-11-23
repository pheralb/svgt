import { positionAt, type Diagnostic } from "../utils/diagnostics";
import {
  REACT_SVG_ATTRIBUTES,
  REACT_SVG_ELEMENTS,
} from "../generated/react-svg-attributes";
import { suggest } from "../suggest";

interface Node {
  type: string;
  start: number;
  end: number;
  [key: string]: unknown;
}

interface JsxIdentifier extends Node {
  type: "JSXIdentifier";
  name: string;
}

interface JsxNamespacedName extends Node {
  type: "JSXNamespacedName";
  namespace: JsxIdentifier;
  name: JsxIdentifier;
}

/** Element names can also be member expressions (`<Foo.Bar>`): skipped. */
type JsxName = JsxIdentifier | JsxNamespacedName | Node;

const isNode = (value: unknown): value is Node =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as { type?: unknown }).type === "string";

/** Visit every node of an ESTree-like AST. */
const walk = (node: Node, visit: (node: Node) => void): void => {
  visit(node);
  for (const value of Object.values(node)) {
    if (Array.isArray(value)) {
      for (const item of value) if (isNode(item)) walk(item, visit);
    } else if (isNode(value)) {
      walk(value, visit);
    }
  }
};

/** `viewBox`, or `xlink:href` for namespaced names. */
const attributeName = (name: JsxIdentifier | JsxNamespacedName): string =>
  name.type === "JSXNamespacedName"
    ? `${name.namespace.name}:${name.name.name}`
    : name.name;

/** `stroke-width` → `strokeWidth`. */
const camelCase = (name: string) =>
  name.replace(/[-:]([a-z])/g, (_, char: string) => char.toUpperCase());

/** `program`: the AST returned by oxc-parser for `code`. */
export const checkReactSvgAttributes = (
  program: object,
  code: string,
): Diagnostic[] => {
  const diagnostics: Diagnostic[] = [];
  if (!isNode(program)) return diagnostics;

  walk(program, (node) => {
    if (node.type !== "JSXOpeningElement") return;
    const elementName = node.name as JsxName;
    if (elementName.type !== "JSXIdentifier") return;
    const element = (elementName as JsxIdentifier).name;
    const propsType = REACT_SVG_ELEMENTS.get(element);
    if (!propsType) return;

    for (const attribute of node.attributes as Node[]) {
      if (attribute.type !== "JSXAttribute") continue; // spreads
      const name = attributeName(
        attribute.name as JsxIdentifier | JsxNamespacedName,
      );
      if (REACT_SVG_ATTRIBUTES.has(name)) continue;
      const position = positionAt(code, attribute.start);

      if (name.includes("-") && !name.includes(":")) {
        // Allowed by TypeScript, but React expects the camelCase prop:
        const camel = camelCase(name);
        if (
          !name.startsWith("data-") &&
          !name.startsWith("aria-") &&
          REACT_SVG_ATTRIBUTES.has(camel)
        ) {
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
  });

  return diagnostics;
};
