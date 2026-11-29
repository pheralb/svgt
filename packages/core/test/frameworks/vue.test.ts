import { describe, expect, test } from "vitest";

import { ICON, svg } from "../fixtures";
import { transform } from "../../src/frameworks/vue";

describe("vue", () => {
  test("transforms an icon into a single-file component", () => {
    expect(transform(ICON)).toMatchInlineSnapshot(`
      "<template>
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
      </template>
      "
    `);
  });

  test("relies on attribute fallthrough instead of spreading props", () => {
    expect(transform(ICON)).not.toContain("props");
  });

  test("escapes braces, so text is not read as an interpolation", () => {
    expect(transform(svg("", "<text>{{ a }}</text>"))).toContain(
      "<text>&#123;&#123; a &#125;&#125;</text>",
    );
  });

  test.for(["style", "script"])(
    "renders <%s> through <component>, which Vue templates allow",
    (name) => {
      const code = transform(svg("", `<${name}>.a { fill: red }</${name}>`));
      expect(code).toContain(
        `<component is="${name}">.a &#123; fill: red &#125;</component>`,
      );
    },
  );
});
