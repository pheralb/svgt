import type { SvgAttribute, SvgElement, SvgNode } from "./parser";

export interface PrinterOptions {
  /** Return the printed attribute (e.g. `fill="red"`), or `null` to drop it. */
  attribute: (attribute: SvgAttribute, element: SvgElement) => string | null;
  /** Escape a text node for the target template syntax. */
  text: (value: string, parent: SvgElement) => string;
  /** Extra tokens appended to the root `<svg>` (e.g. `{...props}`). */
  rootExtras?: string[];
  /** Base indentation level. */
  indent?: number;
}

const INDENT = "  ";
const MAX_LINE = 80;

export const printSvg = (root: SvgElement, options: PrinterOptions): string => {
  const printNode = (
    node: SvgNode,
    parent: SvgElement,
    depth: number,
  ): string => {
    const pad = INDENT.repeat(depth);
    if (node.type === "text") return pad + options.text(node.value, parent);

    const attributes = node.attributes
      .map((attribute) => options.attribute(attribute, node))
      .filter((value): value is string => value !== null);
    if (node === root && options.rootExtras)
      attributes.push(...options.rootExtras);

    const inline = attributes.length ? ` ${attributes.join(" ")}` : "";
    const fits = pad.length + node.name.length + inline.length + 3 <= MAX_LINE;
    const attrs =
      fits || attributes.length < 2
        ? inline
        : `\n${attributes.map((a) => pad + INDENT + a).join("\n")}\n${pad}`;

    if (!node.children.length) {
      return `${pad}<${node.name}${attrs}${attrs.endsWith("\n" + pad) ? "" : " "}/>`;
    }

    const onlyText = node.children.every((child) => child.type === "text");
    if (onlyText) {
      const content = node.children
        .map((child) => options.text((child as { value: string }).value, node))
        .join(" ");
      return `${pad}<${node.name}${attrs}>${content}</${node.name}>`;
    }

    const children = node.children
      .map((child) => printNode(child, node, depth + 1))
      .join("\n");
    return `${pad}<${node.name}${attrs}>\n${children}\n${pad}</${node.name}>`;
  };

  return printNode(root, root, options.indent ?? 0);
};
