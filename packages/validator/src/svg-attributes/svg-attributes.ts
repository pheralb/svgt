import { positionAt, type Diagnostic } from "../utils/diagnostics";
import {
  SVG_ATTRIBUTE_PREFIXES,
  SVG_ATTRIBUTES,
  SVG_ELEMENTS,
} from "../generated/svg-attributes";
import { suggest } from "../suggest";

/**
 * Checks SVG attribute names in markup (Svelte, Vue, Angular, Astro and
 * Web Components output) against `SVGAttributes` from `svelte/elements`,
 * generated at build time.
 *
 * Unknown attributes are reported as warnings: browsers ignore them and the
 * frameworks' compilers accept them, but they have no effect.
 * Each framework turns its own AST into a list of `MarkupElement`s.
 */

export interface MarkupAttribute {
  name: string;
  /** 0-based offset of the attribute in the validated code. */
  offset: number;
}

export interface MarkupElement {
  name: string;
  attributes: MarkupAttribute[];
}

const isAllowed = (name: string) =>
  SVG_ATTRIBUTES.has(name) ||
  SVG_ATTRIBUTE_PREFIXES.some((prefix) => name.startsWith(prefix));

export const checkSvgAttributes = (
  elements: Iterable<MarkupElement>,
  code: string,
): Diagnostic[] => {
  const diagnostics: Diagnostic[] = [];
  for (const element of elements) {
    // Only SVG elements: `<title>`, `<style>`, `<a>` are typed as HTML.
    if (!SVG_ELEMENTS.has(element.name)) continue;
    for (const { name, offset } of element.attributes) {
      if (isAllowed(name)) continue;
      const suggestion = suggest(name, SVG_ATTRIBUTES);
      diagnostics.push({
        message:
          `Unknown SVG attribute '${name}' on <${element.name}>: browsers ignore it.` +
          (suggestion ? ` Did you mean '${suggestion}'?` : ""),
        category: "warning",
        code: "svg-attribute",
        ...positionAt(code, offset),
      });
    }
  }
  return diagnostics;
};

// AST → MarkupElement[]

type AnyObject = Record<string, unknown>;

/** Visit every object of a JSON-like tree (any AST shape). */
const walk = (value: unknown, visit: (node: AnyObject) => void): void => {
  const seen = new WeakSet<object>();
  const step = (current: unknown) => {
    if (typeof current !== "object" || current === null || seen.has(current)) {
      return;
    }
    seen.add(current);
    if (Array.isArray(current)) {
      current.forEach(step);
      return;
    }
    visit(current as AnyObject);
    Object.values(current).forEach(step);
  };
  step(value);
};

interface SvelteNode {
  type: string;
  name: string;
  start: number;
  attributes: SvelteNode[];
}

/** Elements of a Svelte AST (`parse(code, { modern: true })`). */
export const svelteElements = (ast: unknown): MarkupElement[] => {
  const elements: MarkupElement[] = [];
  walk(ast, (node) => {
    if (node.type !== "RegularElement") return;
    const { name, attributes } = node as unknown as SvelteNode;
    elements.push({
      name,
      attributes: attributes
        // Spreads and directives have other types:
        .filter((attribute) => attribute.type === "Attribute")
        .map((attribute) => ({
          name: attribute.name,
          offset: attribute.start,
        })),
    });
  });
  return elements;
};

interface VueNode {
  type: number;
  tag: string;
  name: string;
  loc: { start: { offset: number } };
  props: VueNode[];
}

const VUE_ELEMENT = 1;
const VUE_ATTRIBUTE = 6; // static attribute (directives are type 7)

/**
 * Elements of a Vue template AST. `base` is added to the offsets, for
 * templates parsed out of a larger file.
 */
export const vueElements = (ast: unknown, base = 0): MarkupElement[] => {
  const elements: MarkupElement[] = [];
  walk(ast, (node) => {
    if (node.type !== VUE_ELEMENT || typeof node.tag !== "string") return;
    const { tag, props } = node as unknown as VueNode;
    elements.push({
      name: tag,
      attributes: props
        .filter((prop) => prop.type === VUE_ATTRIBUTE)
        .map((prop) => ({
          name: prop.name,
          offset: base + prop.loc.start.offset,
        })),
    });
  });
  return elements;
};

interface AstroNode {
  type: string;
  name: string;
  kind?: string;
  position?: { start: { offset: number } };
  attributes?: AstroNode[];
}

// Attribute kinds with a literal name (not `{...spread}` / `{expression}`):
const ASTRO_STATIC = new Set(["quoted", "empty", "template-literal"]);

/** Elements of an Astro AST (`parse(code, { position: true })`). */
export const astroElements = (ast: unknown): MarkupElement[] => {
  const elements: MarkupElement[] = [];
  walk(ast, (node) => {
    if (node.type !== "element") return;
    const { name, attributes = [] } = node as unknown as AstroNode;
    elements.push({
      name,
      attributes: attributes
        .filter(
          (attribute) =>
            ASTRO_STATIC.has(attribute.kind ?? "") && attribute.position,
        )
        .map((attribute) => ({
          name: attribute.name,
          offset: attribute.position!.start.offset,
        })),
    });
  });
  return elements;
};

interface TemplateLiteral {
  type: "TemplateLiteral";
  expressions: unknown[];
  quasis: { start: number; end: number }[];
}

/**
 * Markup inside template literals without expressions (Angular `template`,
 * Web Components `innerHTML`), found in a JS/TS AST from oxc-parser.
 * `parseHtml` parses one template and returns its elements, with offsets
 * relative to that template.
 */
export const templateLiteralElements = (
  program: unknown,
  code: string,
  parseHtml: (html: string) => MarkupElement[],
): MarkupElement[] => {
  const elements: MarkupElement[] = [];
  walk(program, (node) => {
    if (node.type !== "TemplateLiteral") return;
    const { expressions, quasis } = node as unknown as TemplateLiteral;
    if (expressions.length || quasis.length !== 1) return;
    const { start, end } = quasis[0]!;
    for (const element of parseHtml(code.slice(start, end))) {
      elements.push({
        name: element.name,
        attributes: element.attributes.map((attribute) => ({
          name: attribute.name,
          offset: start + attribute.offset,
        })),
      });
    }
  });
  return elements;
};
