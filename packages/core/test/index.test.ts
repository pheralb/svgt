import { describe, expect, test, vi } from "vitest";

import { ICON, svg } from "./fixtures";
import {
  transform,
  type Framework,
  type OutputOptions,
  type PreTransform,
} from "../src";

// Frameworks
import { FRAMEWORK_IDS } from "../src/frameworks";
import { transform as vue } from "../src/frameworks/vue";
import { transform as react } from "../src/frameworks/react";
import { transform as solid } from "../src/frameworks/solid";
import { transform as astro } from "../src/frameworks/astro";
import { transform as preact } from "../src/frameworks/preact";
import { transform as svelte } from "../src/frameworks/svelte";
import { transform as angular } from "../src/frameworks/angular";
import { transform as webComponents } from "../src/frameworks/web-components";

const transformers = {
  react,
  preact,
  solid,
  svelte,
  vue,
  angular,
  astro,
  "web-components": webComponents,
} satisfies Record<Framework, unknown>;

const markup = (input: string, output: OutputOptions = {}): string =>
  transform(input, "svelte", {
    output: { expandProps: false, ...output },
  }).trimEnd();

const lines = (...value: string[]): string => value.join("\n");

describe("transform", () => {
  test.for(FRAMEWORK_IDS)("delegates to the %s transformer", (framework) => {
    const options = { output: { name: "house" } };
    expect(transform(ICON, framework, options)).toBe(
      transformers[framework](ICON, options),
    );
  });

  test("throws for an unknown framework", () => {
    expect(() => transform(ICON, "qwik" as Framework)).toThrow(
      '[svgt] Unknown framework "qwik"',
    );
  });

  describe("parsing", () => {
    test("ignores the XML declaration, doctype and comments", () => {
      const input = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">
<!-- Generator: Some Tool -->
<svg><!-- inner comment --><path /></svg>`;
      expect(markup(input)).toBe(lines("<svg>", "  <path />", "</svg>"));
    });

    test("finds the <svg> root after other top-level elements", () => {
      expect(markup('<metadata /><svg id="root"></svg>')).toBe(
        '<svg id="root" />',
      );
    });

    test("ignores anything after the <svg> root", () => {
      expect(markup('<svg id="root"></svg>\n<!-- end --> trailing text')).toBe(
        '<svg id="root" />',
      );
    });

    test("accepts single-quoted, unquoted and valueless attributes", () => {
      expect(markup("<svg width=24 height='24' focusable></svg>")).toBe(
        '<svg width="24" height="24" focusable="" />',
      );
    });

    test("decodes numeric entities", () => {
      expect(markup(svg('aria-label="&#65;&#x42;&#X43;"'))).toBe(
        '<svg aria-label="ABC" />',
      );
      expect(markup(svg("", "<title>&#x1F3E0; Home</title>"))).toContain(
        "<title>\u{1F3E0} Home</title>",
      );
    });

    test("collapses whitespace in text and drops whitespace between elements", () => {
      const input =
        "<svg>\n  <title>\n  Home \t sweet\n</title>\n  <path />\n</svg>";
      expect(markup(input)).toBe(
        lines("<svg>", "  <title>Home sweet</title>", "  <path />", "</svg>"),
      );
    });

    test("keeps CDATA content verbatim", () => {
      const css = ".a > .b { fill: red; }";
      expect(markup(svg("", `<style><![CDATA[${css}]]></style>`))).toBe(
        lines("<svg>", `  <style>${css}</style>`, "</svg>"),
      );
    });

    test.for([
      ["there is no <svg> root", "<g></g>", "No <svg> root element found"],
      ["the input is empty", "", "No <svg> root element found"],
      [
        "a tag is never closed",
        "<svg><g></svg>",
        "Unexpected closing tag </svg>",
      ],
      ["the root is never closed", "<svg><path />", "Unclosed tag <svg>"],
      [
        "a closing tag has no opening tag",
        "<svg></g></svg>",
        "Unexpected closing tag </g>",
      ],
      [
        "an attribute value is not closed",
        '<svg fill="red></svg>',
        'Unclosed attribute value for "fill"',
      ],
      [
        "the input ends inside a tag",
        '<svg fill="red"',
        "Unexpected end of input",
      ],
      ["a self-closing tag lacks '>'", "<svg><path / ></svg>", "Expected '>'"],
      ["a comment is not closed", "<svg><!-- oops</svg>", 'Expected "-->"'],
      ["a tag has no name", "<svg>< /svg>", "Expected a tag or attribute name"],
    ] satisfies [string, string, string][])(
      "throws when %s",
      ([, input, message]) => {
        expect(() => transform(input, "react")).toThrow(message);
      },
    );

    test("prefixes parse errors and reports the position", () => {
      expect(() => transform("<svg><path />", "react")).toThrow(
        /^\[svgt\] Unclosed tag <svg> \(at position \d+\)$/,
      );
    });

    test.for(FRAMEWORK_IDS)("throws parse errors for %s", (framework) => {
      expect(() => transform("<g />", framework)).toThrow(
        "[svgt] No <svg> root element found",
      );
    });
  });

  describe("layout", () => {
    test("indents children two spaces per level", () => {
      expect(markup('<svg><g><path d="M0 0" /></g></svg>')).toBe(
        lines("<svg>", "  <g>", '    <path d="M0 0" />', "  </g>", "</svg>"),
      );
    });

    test("puts text on its own line when mixed with elements", () => {
      expect(markup("<svg><text>Hi <tspan>there</tspan></text></svg>")).toBe(
        lines(
          "<svg>",
          "  <text>",
          "    Hi",
          "    <tspan>there</tspan>",
          "  </text>",
          "</svg>",
        ),
      );
    });

    test("keeps tags under 80 columns on one line", () => {
      const value = "x".repeat(30);
      expect(markup(`<svg a="${value}" b="${value}"></svg>`)).toBe(
        `<svg a="${value}" b="${value}" />`,
      );
    });

    test("puts each attribute on its own line when the tag exceeds 80 columns", () => {
      const value = "x".repeat(40);
      expect(markup(`<svg a="${value}" b="${value}"><path /></svg>`)).toBe(
        lines(
          "<svg",
          `  a="${value}"`,
          `  b="${value}"`,
          ">",
          "  <path />",
          "</svg>",
        ),
      );
    });

    test("closes a wrapped self-closing tag without an extra space", () => {
      const value = "x".repeat(40);
      expect(markup(`<svg a="${value}" b="${value}"></svg>`)).toBe(
        lines("<svg", `  a="${value}"`, `  b="${value}"`, "/>"),
      );
    });

    test("never wraps a single attribute", () => {
      const d = "M0 0".repeat(50);
      expect(markup(svg(`d="${d}"`))).toBe(`<svg d="${d}" />`);
    });
  });

  describe("output.name", () => {
    test("defaults to SvgIcon", () => {
      expect(transform(ICON, "react")).toContain("const SvgIcon = (");
    });

    test.for([
      ["house", "House"],
      ["house-icon", "HouseIcon"],
      ["house_icon", "HouseIcon"],
      ["house icon", "HouseIcon"],
      ["houseIcon", "HouseIcon"],
      ["house-icon.svg", "HouseIcon"],
      ["HOUSE.SVG", "HOUSE"],
      ["--house--icon--", "HouseIcon"],
      ["1st-place", "Svg1stPlace"],
      ["", "SvgIcon"],
      ["---", "SvgIcon"],
    ] satisfies [string, string][])(
      "converts %j to the identifier %s",
      ([name, expected]) => {
        expect(transform(ICON, "react", { output: { name } })).toContain(
          `const ${expected} = (`,
        );
      },
    );

    test.for([
      ["HouseIcon", "house-icon"],
      ["SVGIcon", "svg-icon"],
      ["HTMLParserIcon", "html-parser-icon"],
      ["Icon2Go", "icon2-go"],
    ] satisfies [string, string][])(
      "converts %s to the kebab-case selector %s",
      ([name, expected]) => {
        expect(transform(ICON, "angular", { output: { name } })).toContain(
          `selector: "${expected}"`,
        );
      },
    );
  });

  describe("output.dimensions", () => {
    const input = svg(
      'width="24" height="24" viewBox="0 0 24 24"',
      '<rect width="4" />',
    );

    test.for([undefined, true])("keeps width and height with %j", (value) => {
      expect(markup(input, { dimensions: value })).toContain(
        '<svg width="24" height="24" viewBox="0 0 24 24">',
      );
    });

    test("removes width and height from the root <svg> only with false", () => {
      expect(markup(input, { dimensions: false })).toBe(
        lines('<svg viewBox="0 0 24 24">', '  <rect width="4" />', "</svg>"),
      );
    });
  });

  describe("output.svgProps", () => {
    const input = svg('fill="none" viewBox="0 0 24 24"');

    test("adds, replaces in place and removes attributes", () => {
      expect(
        markup(input, {
          svgProps: { fill: "currentColor", role: "img", viewBox: null },
        }),
      ).toBe('<svg fill="currentColor" role="img" />');
    });

    test("ignores null for attributes that are not there", () => {
      expect(markup(input, { svgProps: { stroke: null } })).toBe(
        '<svg fill="none" viewBox="0 0 24 24" />',
      );
    });

    test("runs after dimensions, so its width and height are kept", () => {
      expect(
        markup(svg('width="24" height="24"'), {
          dimensions: false,
          svgProps: { width: "1em" },
        }),
      ).toBe('<svg width="1em" />');
    });

    test.for(["stroke-width", "xlink:href", "data-a.b", "_private"])(
      "accepts the attribute name %s",
      (name) => {
        expect(markup(input, { svgProps: { [name]: "x" } })).toContain(
          `${name}="x"`,
        );
      },
    );

    test.for(["1fill", "-fill", "a b", "a=b", '"a"', "{a}", "a>"])(
      "rejects the attribute name %j",
      (name) => {
        expect(() => markup(input, { svgProps: { [name]: "x" } })).toThrow(
          `[svgt] Invalid attribute name in svgProps: "${name}"`,
        );
      },
    );
  });

  describe("output.expandProps", () => {
    const input = svg('fill="none"');
    const root = (output: OutputOptions = {}) =>
      transform(input, "svelte", { output }).trimEnd().split("\n").at(-1);

    test("spreads the props after the attributes by default", () => {
      expect(root()).toBe('<svg fill="none" {...props} />');
    });

    test('spreads the props before the attributes with "start"', () => {
      expect(root({ expandProps: "start" })).toBe(
        '<svg {...props} fill="none" />',
      );
    });

    test("spreads the props after the attributes added by svgProps", () => {
      expect(root({ svgProps: { role: "img" } })).toBe(
        '<svg fill="none" role="img" {...props} />',
      );
    });

    test("does not spread the props with false", () => {
      expect(
        transform(input, "svelte", { output: { expandProps: false } }),
      ).toBe('<svg fill="none" />\n');
    });

    test.for([true, "middle", null])("rejects %j", (expandProps) => {
      expect(() =>
        transform(input, "svelte", {
          output: { expandProps: expandProps as OutputOptions["expandProps"] },
        }),
      ).toThrow(
        /^\[svgt\] Invalid expandProps: .+\. Use "start", "end" or false\.$/,
      );
    });
  });

  describe("output.exportType", () => {
    test("rejects an invalid value", () => {
      expect(() =>
        transform(ICON, "react", {
          output: { exportType: "named" as OutputOptions["exportType"] },
        }),
      ).toThrow(
        '[svgt] Invalid exportType: "named". Use "default" or "directly".',
      );
    });
  });

  describe("preTransform", () => {
    test("runs on the raw SVG before it's parsed", () => {
      const input = svg('fill="none"');
      const preTransform = vi.fn<PreTransform>((value) =>
        value.replace('fill="none"', 'fill="red"'),
      );

      const code = transform(input, "svelte", {
        preTransform,
        output: { expandProps: false },
      });

      expect(preTransform).toHaveBeenCalledExactlyOnceWith(input);
      expect(code).toBe('<svg fill="red" />\n');
    });

    test("wraps errors it throws, keeping the original as the cause", () => {
      const cause = new Error("boom");
      const preTransform = () => {
        throw cause;
      };

      expect(() => transform(ICON, "react", { preTransform })).toThrow(
        expect.objectContaining({
          message: "[svgt] preTransform failed: boom",
          cause,
        }),
      );
    });

    test("reports thrown values that are not errors", () => {
      const preTransform = () => {
        // eslint-disable-next-line @typescript-eslint/only-throw-error
        throw "nope";
      };

      expect(() => transform(ICON, "react", { preTransform })).toThrow(
        "[svgt] preTransform failed: nope",
      );
    });

    test("rejects async functions", () => {
      const preTransform = (value: string) => Promise.resolve(value);

      expect(() =>
        transform(ICON, "react", {
          preTransform: preTransform as unknown as PreTransform,
        }),
      ).toThrow("[svgt] preTransform must return a string, got a Promise");
    });

    test("rejects results that are not strings", () => {
      const preTransform = () => undefined;

      expect(() =>
        transform(ICON, "react", {
          preTransform: preTransform as unknown as PreTransform,
        }),
      ).toThrow("[svgt] preTransform must return a string, got undefined");
    });
  });
});
