import { describe, expect, test } from "vitest";

import { transform } from "../../src/frameworks/angular";
import { ICON, svg } from "../fixtures";

describe("angular", () => {
  test("transforms an icon into a standalone component", () => {
    expect(transform(ICON, { output: { name: "house" } }))
      .toMatchInlineSnapshot(`
        "import { ChangeDetectionStrategy, Component } from "@angular/core";

        @Component({
          selector: "house",
          changeDetection: ChangeDetectionStrategy.OnPush,
          host: { style: "display: contents" },
          template: \`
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
          \`,
        })
        export class HouseComponent {}
        "
      `);
  });

  test("does not add a second Component suffix", () => {
    const code = transform(ICON, { output: { name: "HouseComponent" } });
    expect(code).toContain("export class HouseComponent {}");
    expect(code).toContain('selector: "house-component"');
  });

  test("does not spread props, as Angular has no spread syntax", () => {
    expect(transform(ICON)).not.toContain("props");
  });

  test("escapes @ in text, so it's not read as a control-flow block", () => {
    expect(transform(svg("", "<text>me@example.com</text>"))).toContain(
      "<text>me&#64;example.com</text>",
    );
  });

  test("escapes the markup for the template literal", () => {
    const code = transform(svg('aria-label="\\`a\\`"', "<text>`b`</text>"));
    expect(code).toContain(String.raw`aria-label="\\\`a\\\`"`);
    expect(code).toContain(String.raw`<text>\`b\`</text>`);
  });

  test("escapes braces, so ${ never reaches the template literal", () => {
    expect(transform(svg('aria-label="${x}"'))).toContain(
      'aria-label="$&#123;x&#125;"',
    );
  });
});
