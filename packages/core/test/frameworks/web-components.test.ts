import { describe, expect, test } from "vitest";

import { ICON, svg } from "../fixtures";
import { transform } from "../../src/frameworks/web-components";

describe("web-components", () => {
  test("transforms an icon into a TypeScript custom element", () => {
    expect(transform(ICON, { output: { name: "house" } }))
      .toMatchInlineSnapshot(`
        "const template = document.createElement("template");
        template.innerHTML = \`
          <style>:host { display: inline-flex; }</style>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
            <path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          </svg>
        \`;

        class House extends HTMLElement {
          static observedAttributes = ["width", "height", "fill", "stroke", "stroke-width"];

          #svg: SVGSVGElement;

          constructor() {
            super();
            const shadow = this.attachShadow({ mode: "open" });
            shadow.append(template.content.cloneNode(true));
            this.#svg = shadow.querySelector("svg")!;
          }

          attributeChangedCallback(
            name: string,
            _previous: string | null,
            value: string | null,
          ) {
            if (value === null) this.#svg.removeAttribute(name);
            else this.#svg.setAttribute(name, value);
          }
        }

        if (!customElements.get("svg-house")) {
          customElements.define("svg-house", House);
        }

        export default House;

        declare global {
          interface HTMLElementTagNameMap {
            "svg-house": House;
          }
        }
        "
      `);
  });

  test("transforms an icon into a JavaScript custom element", () => {
    expect(transform(ICON, { typescript: false, output: { name: "house" } }))
      .toMatchInlineSnapshot(`
      "const template = document.createElement("template");
      template.innerHTML = \`
        <style>:host { display: inline-flex; }</style>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
          <path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        </svg>
      \`;

      class House extends HTMLElement {
        static observedAttributes = ["width", "height", "fill", "stroke", "stroke-width"];

        #svg;

        constructor() {
          super();
          const shadow = this.attachShadow({ mode: "open" });
          shadow.append(template.content.cloneNode(true));
          this.#svg = /** @type {SVGSVGElement} */ (shadow.querySelector("svg"));
        }

        attributeChangedCallback(
          name,
          _previous,
          value,
        ) {
          if (value === null) this.#svg.removeAttribute(name);
          else this.#svg.setAttribute(name, value);
        }
      }

      if (!customElements.get("svg-house")) {
        customElements.define("svg-house", House);
      }

      export default House;
      "
    `);
  });

  test('exports the class directly with exportType: "directly"', () => {
    const code = transform(ICON, { output: { exportType: "directly" } });
    expect(code).toContain("export class SvgIcon extends HTMLElement");
    expect(code).not.toContain("export default");
  });

  test.for([
    ["HouseIcon", "house-icon"],
    ["House", "svg-house"],
  ])(
    "names the element for %s <%s>, as custom element names need a hyphen",
    ([name, tag]) => {
      const code = transform(ICON, { output: { name } });
      expect(code).toContain(`customElements.define("${tag}", ${name});`);
    },
  );

  test("does not spread props", () => {
    expect(transform(ICON)).not.toContain("...props");
  });

  test("escapes the markup for HTML and the template literal", () => {
    const code = transform(
      svg('aria-label="`${x}` &quot;"', "<text>a &lt; b</text>"),
    );
    expect(code).toContain(String.raw`aria-label="\`\${x}\` &quot;"`);
    expect(code).toContain("<text>a &lt; b</text>");
  });

  test("keeps <style> content raw", () => {
    const code = transform(svg("", "<style>.a > .b { fill: red }</style>"));
    expect(code).toContain("<style>.a > .b { fill: red }</style>");
  });
});
