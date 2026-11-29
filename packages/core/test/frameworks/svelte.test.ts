import { describe, expect, test } from "vitest";

import { ICON, svg } from "../fixtures";
import { transform } from "../../src/frameworks/svelte";

describe("svelte", () => {
  test("transforms an icon into a TypeScript component", () => {
    expect(transform(ICON)).toMatchInlineSnapshot(`
      "<script lang="ts">
        import type { SVGAttributes } from "svelte/elements";

        let props: SVGAttributes<SVGSVGElement> = $props();
      </script>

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
      "
    `);
  });

  test("transforms an icon into a JavaScript component", () => {
    expect(transform(ICON, { typescript: false })).toMatchInlineSnapshot(`
      "<script>
        let props = $props();
      </script>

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
      "
    `);
  });

  test("prints only the markup without the props spread", () => {
    expect(
      transform(svg('fill="none"'), { output: { expandProps: false } }),
    ).toBe('<svg fill="none" />\n');
  });

  test("ignores exportType, as Svelte components have a single default export", () => {
    expect(transform(ICON, { output: { exportType: "directly" } })).toBe(
      transform(ICON),
    );
  });

  test("escapes braces in attributes and text", () => {
    const code = transform(svg('aria-label="{a}"', "<text>{b}</text>"));
    expect(code).toContain('aria-label="&#123;a&#125;"');
    expect(code).toContain("<text>&#123;b&#125;</text>");
  });

  test("keeps <style> content raw", () => {
    const code = transform(svg("", "<style>.a > .b { fill: red }</style>"));
    expect(code).toContain("<style>.a > .b { fill: red }</style>");
  });
});
