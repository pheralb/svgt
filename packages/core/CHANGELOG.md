# @svgt/core

## 0.2.0

### Minor Changes

- 3c2af72: Add `exportTypeOption` and `expandPropsOption` to `FRAMEWORKS`, next to `typescriptOption`. They tell whether a framework uses `output.exportType` (React, Web Components) and `output.expandProps` (React, Svelte, Astro), so tools built on `@svgt/core` can show or validate those options.

  ```ts
  import { FRAMEWORKS } from "@svgt/core/frameworks";

  FRAMEWORKS.react.exportTypeOption; // true
  FRAMEWORKS.vue.expandPropsOption; // false
  ```

- 3c2af72: Add Preact and Solid. Both output a function component that spreads `props` onto the `<svg>`, with attributes in their SVG spelling (`class`, `stroke-width`), and accept the `typescript`, `output.exportType` and `output.expandProps` options.

  ```ts
  import { transform } from "@svgt/core";

  transform(svg, "preact");
  transform(svg, "solid");
  ```

  The CLI accepts `--framework preact` and `--framework solid`.
