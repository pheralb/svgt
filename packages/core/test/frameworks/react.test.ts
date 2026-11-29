import { describe, expect, test } from "vitest";

import { transform } from "../../src/frameworks/react";
import { ICON, svg } from "../fixtures";

describe("react", () => {
  test("transforms an icon into a TypeScript component", () => {
    expect(transform(ICON, { output: { name: "house" } }))
      .toMatchInlineSnapshot(`
        "import type { SVGProps } from "react";

        const House = (props: SVGProps<SVGSVGElement>) => (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            {...props}
          >
            <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
            <path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          </svg>
        );

        export default House;
        "
      `);
  });

  test("transforms an icon into a JavaScript component", () => {
    expect(transform(ICON, { typescript: false })).toMatchInlineSnapshot(`
      "const SvgIcon = (props) => (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          {...props}
        >
          <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8" />
          <path d="M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        </svg>
      );

      export default SvgIcon;
      "
    `);
  });

  describe("output", () => {
    test('exports the component directly with exportType: "directly"', () => {
      const code = transform(ICON, { output: { exportType: "directly" } });
      expect(code).toContain("export const SvgIcon = (");
      expect(code).not.toContain("export default");
    });

    test("takes no props without the props spread", () => {
      const code = transform(ICON, { output: { expandProps: false } });
      expect(code).toContain("const SvgIcon = () => (");
      expect(code).not.toContain("{...props}");
      expect(code).not.toContain("import");
    });

    test('spreads the props first with expandProps: "start"', () => {
      const code = transform(svg('fill="none"'), {
        output: { expandProps: "start" },
      });
      expect(code).toContain('<svg {...props} fill="none" />');
    });
  });

  describe("attributes", () => {
    test.for([
      ['class="icon"', 'className="icon"'],
      ['stroke-width="2"', 'strokeWidth="2"'],
      ['xlink:href="#a"', 'xlinkHref="#a"'],
      ['xml:space="preserve"', 'xmlSpace="preserve"'],
      ['data-icon-name="x"', 'data-icon-name="x"'],
      ['aria-hidden="true"', 'aria-hidden="true"'],
      ['tabindex="-1"', "tabIndex={-1}"],
      ['tabindex="auto"', 'tabIndex="auto"'],
    ])("prints %s as %s", ([input, expected]) => {
      expect(transform(svg(input))).toContain(expected);
    });

    test.for([
      [
        'aria-label="say &quot;hi&quot;"',
        String.raw`aria-label={"say \"hi\""}`,
      ],
      ['aria-label="a{b}"', 'aria-label={"a{b}"}'],
      ['aria-label="a &amp; b"', 'aria-label={"a & b"}'],
    ])(
      "uses a JS string for values JSX can't quote: %s",
      ([input, expected]) => {
        expect(transform(svg(input))).toContain(expected);
      },
    );
  });

  describe("style", () => {
    test("converts the style attribute to an object", () => {
      const code = transform(
        svg(
          'style="fill: red; stroke-width: 2px; -webkit-transform: none; -ms-filter: none"',
        ),
      );
      expect(code).toContain(
        'style={{ fill: "red", strokeWidth: "2px", WebkitTransform: "none", msFilter: "none" }}',
      );
    });

    test.for([
      ["-moz-user-select", "MozUserSelect"],
      ["-MS-Filter", "msFilter"],
      ["Stroke-Width", "strokeWidth"],
    ] satisfies [string, string][])(
      "normalizes the property %s to %s",
      ([property, key]) => {
        expect(transform(svg(`style="${property}: none"`))).toContain(
          `style={{ ${key}: "none" }}`,
        );
      },
    );

    test("skips empty and malformed declarations", () => {
      const code = transform(
        svg('style="fill: red;; color; : blue; opacity:"'),
      );
      expect(code).toContain('style={{ fill: "red" }}');
    });

    test("keeps custom properties as quoted keys and casts them to CSSProperties", () => {
      const code = transform(svg('style="--size: 24px; color: red"'));
      expect(code).toContain(
        'style={{ "--size": "24px", color: "red" } as CSSProperties}',
      );
      expect(code).toContain(
        'import type { CSSProperties, SVGProps } from "react";',
      );
    });

    test("does not cast custom properties in JavaScript", () => {
      const code = transform(svg('style="--size: 24px"'), {
        typescript: false,
      });
      expect(code).toContain('style={{ "--size": "24px" }}');
      expect(code).not.toContain("CSSProperties");
    });
  });

  describe("text", () => {
    test("escapes characters JSX would interpret", () => {
      const code = transform(svg("", "<text>{a} &lt; b &amp; c</text>"));
      expect(code).toContain('<text>{"{"}a{"}"} {"<"} b {"&"} c</text>');
    });

    test.for(["style", "script"])(
      "prints <%s> content as a JS string",
      (name) => {
        const code = transform(svg("", `<${name}>.a { fill: red }</${name}>`));
        expect(code).toContain(`<${name}>{".a { fill: red }"}</${name}>`);
      },
    );
  });
});
