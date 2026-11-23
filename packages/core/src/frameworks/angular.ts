import { printSvg } from "../printer";

import { toKebabCase } from "../utils/case";
import { bracedTemplate } from "../utils/template";
import { escapeTemplateLiteral } from "../utils/escape";
import { resolveOptions, type BaseTransformOptions } from "../utils/options";

/**
 * Convert an SVG string into an Angular standalone component.
 * Angular components are always TypeScript.
 */
export const transform = (
  svg: string,
  options?: BaseTransformOptions,
): string => {
  const { root, name } = resolveOptions(svg, options);
  const printer = bracedTemplate();
  const markup = printSvg(root, {
    ...printer,
    text: (value, parent) => printer.text(value, parent).replace(/@/g, "&#64;"),
    indent: 2,
  });
  const selector = toKebabCase(name);
  const className = name.endsWith("Component") ? name : `${name}Component`;

  return `import { ChangeDetectionStrategy, Component } from "@angular/core";

@Component({
  selector: "${selector}",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: "display: contents" },
  template: \`
${escapeTemplateLiteral(markup)}
  \`,
})
export class ${className} {}
`;
};

export type { BaseTransformOptions as TransformOptions } from "../utils/options";
