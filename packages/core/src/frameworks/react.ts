import type { SVGProps } from "react";
import type { SvgAttribute } from "../parser";

import { printSvg } from "../printer";
import { toCamelCase } from "../utils/case";
import { RAW_TEXT_ELEMENTS } from "../utils/template";
import { hasPropsSpread } from "../customizers/expand-props";
import { resolveOptions, type TransformOptions } from "../utils/options";

type ReactSvgAttribute = keyof SVGProps<SVGSVGElement>;

const reactAttributeName = (name: string): string => {
  if (name === "class") return "className" satisfies ReactSvgAttribute;
  if (name === "tabindex") return "tabIndex" satisfies ReactSvgAttribute;
  if (name.startsWith("data-") || name.startsWith("aria-")) return name;
  return toCamelCase(name);
};

const styleToObject = (style: string): string => {
  const entries = style
    .split(";")
    .map((declaration) => {
      const index = declaration.indexOf(":");
      if (index === -1) return null;
      const property = declaration.slice(0, index).trim();
      const value = declaration.slice(index + 1).trim();
      if (!property || !value) return null;
      const key = property.startsWith("--")
        ? JSON.stringify(property)
        : toCamelCase(property.replace(/^-ms-/, "ms-").toLowerCase()).replace(
            /^-([a-z])/,
            (_, char: string) => char.toUpperCase(),
          );
      return `${key}: ${JSON.stringify(value)}`;
    })
    .filter(Boolean);
  return `{{ ${entries.join(", ")} }}`;
};

const NUMERIC_PROPS = new Set<ReactSvgAttribute>(["tabIndex"]);

const reactAttribute = (
  { name, value }: SvgAttribute,
  typescript: boolean,
): string => {
  const prop = reactAttributeName(name);
  if (prop === "style") {
    const style = styleToObject(value);
    return typescript && style.includes(`"--`)
      ? `style={${style.slice(1, -1)} as CSSProperties}`
      : `style=${style}`;
  }
  if (NUMERIC_PROPS.has(prop as ReactSvgAttribute) && /^-?\d+$/.test(value)) {
    return `${prop}={${value}}`;
  }
  return /["\\&\n{}]/.test(value)
    ? `${prop}={${JSON.stringify(value)}}`
    : `${prop}="${value}"`;
};

const reactText = (value: string, parent: { name: string }): string =>
  RAW_TEXT_ELEMENTS.has(parent.name)
    ? `{${JSON.stringify(value)}}`
    : value.replace(/[{}<>&]/g, (char) => `{${JSON.stringify(char)}}`);

/** Convert an SVG string into a React component. */
export const transform = (svg: string, options?: TransformOptions): string => {
  const { root, name, typescript, exportType } = resolveOptions(svg, options);
  const markup = printSvg(root, {
    attribute: (attribute) => reactAttribute(attribute, typescript),
    text: reactText,
    spread: "{...props}",
    indent: 1,
  });

  const spread = hasPropsSpread(root);
  const types = [
    markup.includes(" as CSSProperties}") && "CSSProperties",
    spread && "SVGProps",
  ].filter(Boolean);
  const header =
    typescript && types.length
      ? `import type { ${types.join(", ")} } from "react";\n\n`
      : "";
  const props = !spread
    ? ""
    : typescript
      ? "props: SVGProps<SVGSVGElement>"
      : "props";

  const component = `const ${name} = (${props}) => (
${markup}
);
`;

  return exportType === "directly"
    ? `${header}export ${component}`
    : `${header}${component}\nexport default ${name};\n`;
};

export type { TransformOptions } from "../utils/options";
