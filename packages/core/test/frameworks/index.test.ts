import { describe, expect, test } from "vitest";

import {
  fileName,
  FRAMEWORK_IDS,
  FRAMEWORKS,
  type Framework,
} from "../../src/frameworks";

describe("FRAMEWORK_IDS", () => {
  test("lists every framework", () => {
    expect(FRAMEWORK_IDS).toEqual([
      "react",
      "preact",
      "solid",
      "svelte",
      "vue",
      "angular",
      "astro",
      "web-components",
    ]);
  });
});

describe("FRAMEWORKS", () => {
  test.for([
    ["react", true],
    ["preact", true],
    ["solid", true],
    ["svelte", true],
    ["vue", false],
    ["angular", false],
    ["astro", true],
    ["web-components", true],
  ] satisfies [Framework, boolean][])(
    "%s accepts the typescript option: %s",
    ([framework, expected]) => {
      expect(FRAMEWORKS[framework].typescriptOption).toBe(expected);
    },
  );

  test.for([
    ["react", true],
    ["preact", true],
    ["solid", true],
    ["svelte", false],
    ["vue", false],
    ["angular", false],
    ["astro", false],
    ["web-components", true],
  ] satisfies [Framework, boolean][])(
    "%s uses the exportType option: %s",
    ([framework, expected]) => {
      expect(FRAMEWORKS[framework].exportTypeOption).toBe(expected);
    },
  );

  test.for([
    ["react", true],
    ["preact", true],
    ["solid", true],
    ["svelte", true],
    ["vue", false],
    ["angular", false],
    ["astro", true],
    ["web-components", false],
  ] satisfies [Framework, boolean][])(
    "%s uses the expandProps option: %s",
    ([framework, expected]) => {
      expect(FRAMEWORKS[framework].expandPropsOption).toBe(expected);
    },
  );
});

describe("fileName", () => {
  test.for([
    ["react", true, "HouseIcon.tsx"],
    ["react", false, "HouseIcon.jsx"],
    ["preact", true, "HouseIcon.tsx"],
    ["preact", false, "HouseIcon.jsx"],
    ["solid", true, "HouseIcon.tsx"],
    ["solid", false, "HouseIcon.jsx"],
    ["svelte", true, "HouseIcon.svelte"],
    ["svelte", false, "HouseIcon.svelte"],
    ["vue", true, "HouseIcon.vue"],
    ["angular", true, "house-icon.component.ts"],
    ["astro", true, "HouseIcon.astro"],
    ["web-components", true, "house-icon.ts"],
    ["web-components", false, "house-icon.js"],
  ] satisfies [Framework, boolean, string][])(
    "%s (typescript: %s) → %s",
    ([framework, typescript, expected]) => {
      expect(fileName(framework, "house-icon", typescript)).toBe(expected);
    },
  );

  test("uses TypeScript by default", () => {
    expect(fileName("react", "house-icon")).toBe("HouseIcon.tsx");
  });

  test("normalizes the name like transform() does", () => {
    expect(fileName("react", "1st-place.svg")).toBe("Svg1stPlace.tsx");
  });
});
