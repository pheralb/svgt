import type { ExportType } from "./options";
import type { SvgElement } from "../parser";

import { RAW_TEXT_ELEMENTS } from "./template";

export interface JsxComponent {
  name: string;
  markup: string;
  params: string;
  imports: string[];
  exportType: ExportType;
}

export const renameTo = (to: string, element: SvgElement): string | null =>
  element.attributes.some(({ name }) => name === to) ? null : to;

/** `name="value"`, or `name={"value"}` when JSX can't quote the value. */
export const jsxAttribute = (name: string, value: string): string =>
  /["\\&\n{}]/.test(value)
    ? `${name}={${JSON.stringify(value)}}`
    : `${name}="${value}"`;

/** Escape a text node: `<style>`/`<script>` content becomes a JS string. */
export const jsxText = (value: string, parent: { name: string }): string =>
  RAW_TEXT_ELEMENTS.has(parent.name)
    ? `{${JSON.stringify(value)}}`
    : value.replace(/[{}<>&]/g, (char) => `{${JSON.stringify(char)}}`);

/** `const Name = (params) => (<svg … />);` with the requested export. */
export const jsxComponent = ({
  name,
  markup,
  params,
  imports,
  exportType,
}: JsxComponent): string => {
  const header = imports.length ? `${imports.join("\n")}\n\n` : "";
  const component = `const ${name} = (${params}) => (
${markup}
);
`;
  return exportType === "directly"
    ? `${header}export ${component}`
    : `${header}${component}\nexport default ${name};\n`;
};
