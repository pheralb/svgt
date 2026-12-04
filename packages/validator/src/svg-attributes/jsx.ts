import type { MarkupElement } from "./svg-attributes";

/**
 * Shared by the JSX checkers (React, Preact and Solid): turns the AST from
 * oxc-parser into `MarkupElement`s, with attribute names as written
 * (`viewBox`, `stroke-width`, `xlink:href`).
 */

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

/**
 * Intrinsic elements (`<svg>`, `<path>`) of `program`, the AST returned by
 * oxc-parser, with their attributes. Spreads are skipped.
 */
export const jsxElements = (program: object): MarkupElement[] => {
  const elements: MarkupElement[] = [];
  if (!isNode(program)) return elements;

  walk(program, (node) => {
    if (node.type !== "JSXOpeningElement") return;
    const elementName = node.name as JsxName;
    if (elementName.type !== "JSXIdentifier") return;
    elements.push({
      name: (elementName as JsxIdentifier).name,
      attributes: (node.attributes as Node[])
        .filter((attribute) => attribute.type === "JSXAttribute")
        .map((attribute) => ({
          name: attributeName(
            attribute.name as JsxIdentifier | JsxNamespacedName,
          ),
          offset: attribute.start,
        })),
    });
  });
  return elements;
};

/**
 * TypeScript does not check JSX attributes with a hyphen in their name
 * (`stroke-width`, `data-id`), unless they are namespaced (`xlink:href`).
 */
export const isUncheckedName = (name: string): boolean =>
  name.includes("-") && !name.includes(":");

/** `data-*` and `aria-*` attributes are valid on any element. */
export const isDataOrAria = (name: string): boolean =>
  name.startsWith("data-") || name.startsWith("aria-");

/** `stroke-width` → `strokeWidth`. */
export const camelCase = (name: string): string =>
  name.replace(/[-:]([a-z])/g, (_, char: string) => char.toUpperCase());

/** `strokeWidth` → `stroke-width`. */
export const kebabCase = (name: string): string =>
  name.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`);
