import { printSvg } from "../printer";
import { toKebabCase } from "../utils/case";
import { RAW_TEXT_ELEMENTS } from "../utils/template";
import { resolveOptions, type TransformOptions } from "../utils/options";
import {
  escapeTemplateLiteral,
  escapeText,
  htmlAttribute,
} from "../utils/escape";

const FORWARDED_ATTRIBUTES = [
  "width",
  "height",
  "fill",
  "stroke",
  "stroke-width",
];

/** Convert an SVG string into a native Web Component (Custom Element). */
export const transform = (svg: string, options?: TransformOptions): string => {
  const { root, name, typescript, exportType } = resolveOptions(svg, options);
  const directly = exportType === "directly";
  const markup = printSvg(root, {
    attribute: (attribute) => htmlAttribute(attribute),
    text: (value, parent) =>
      RAW_TEXT_ELEMENTS.has(parent.name) ? value : escapeText(value),
    indent: 1,
  });

  const kebab = toKebabCase(name);
  const tag = kebab.includes("-") ? kebab : `svg-${kebab}`;
  const observed = FORWARDED_ATTRIBUTES.map((a) => `"${a}"`).join(", ");
  const ts = (code: string) => (typescript ? code : "");

  const types = ts(`
declare global {
  interface HTMLElementTagNameMap {
    "${tag}": ${name};
  }
}
`);

  return `const template = document.createElement("template");
template.innerHTML = \`
  <style>:host { display: inline-flex; }</style>
${escapeTemplateLiteral(markup)}
\`;

${directly ? "export " : ""}class ${name} extends HTMLElement {
  static observedAttributes = [${observed}];

  #svg${ts(": SVGSVGElement")};

  constructor() {
    super();
    const shadow = this.attachShadow({ mode: "open" });
    shadow.append(template.content.cloneNode(true));
    this.#svg = ${typescript ? `shadow.querySelector("svg")!` : `/** @type {SVGSVGElement} */ (shadow.querySelector("svg"))`};
  }

  attributeChangedCallback(
    name${ts(": string")},
    _previous${ts(": string | null")},
    value${ts(": string | null")},
  ) {
    if (value === null) this.#svg.removeAttribute(name);
    else this.#svg.setAttribute(name, value);
  }
}

if (!customElements.get("${tag}")) {
  customElements.define("${tag}", ${name});
}
${directly ? "" : `\nexport default ${name};\n`}${types}`;
};

export type { TransformOptions } from "../utils/options";
