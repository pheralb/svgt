import { describe, expect, test } from "vitest";

import { ICON, svg } from "../fixtures";
import { transform } from "../../src/frameworks/preact";

describe("preact", () => {
  test("transforms an icon into a TypeScript component", () => {
    expect(transform(ICON, { output: { name: "house" } }))
      .toMatchInlineSnapshot(`
      "import type { SVGAttributes } from "preact";

      const House = (props: SVGAttributes<SVGSVGElement>) => (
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
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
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

    test("types the props", () => {
      const code = transform(ICON);
      expect(code).toContain('import type { SVGAttributes } from "preact";');
      expect(code).toContain("(props: SVGAttributes<SVGSVGElement>) => (");
    });
  });

  describe("attributes", () => {
    test.for([
      ['class="icon"', 'class="icon"'],
      ['stroke-width="2"', 'stroke-width="2"'],
      ['viewBox="0 0 24 24"', 'viewBox="0 0 24 24"'],
      ['style="fill: red; --size: 2px"', 'style="fill: red; --size: 2px"'],
      ['data-icon-name="x"', 'data-icon-name="x"'],
      ['aria-hidden="true"', 'aria-hidden="true"'],
    ])("keeps %s as %s", ([input, expected]) => {
      expect(transform(svg(input))).toContain(expected);
    });

    test("prints xlink:href as href", () => {
      const code = transform(
        svg(
          'xmlns:xlink="http://www.w3.org/1999/xlink"',
          '<use xlink:href="#a" />',
        ),
      );
      expect(code).toContain('<use href="#a" />');
      expect(code).not.toContain("xlink");
    });

    test("keeps href over xlink:href", () => {
      const code = transform(svg("", '<use href="#a" xlink:href="#b" />'));
      expect(code).toContain('<use href="#a" />');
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

describe("preact numeric attributes", () => {
  test.for([
    ['tabindex="-1"', "tabindex={-1}"],
    ['aria-level="2"', "aria-level={2}"],
    ['aria-valuenow="0.5"', "aria-valuenow={0.5}"],
    ['tabindex="auto"', 'tabindex="auto"'],
  ])("prints %s as %s", ([input, expected]) => {
    expect(transform(svg(input))).toContain(expected);
  });
});

describe("preact namespaces", () => {
  test("keeps the xml:* attributes Preact declares", () => {
    expect(transform(svg('xml:space="preserve"'))).toContain(
      'xml:space="preserve"',
    );
  });
});
