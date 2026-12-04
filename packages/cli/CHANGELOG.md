# @svgt/cli

## 0.2.0

### Minor Changes

- 3c2af72: `--expand-props` now fails with frameworks that don't spread props (Vue, Angular and Web Components), like `--js` and `--export-type` already do. Before, it was silently ignored.

  ```bash
  svgt icon.svg -f vue --expand-props none
  # [svgt] error --expand-props has no effect with Vue.
  ```

- 3c2af72: Add Preact and Solid. Both output a function component that spreads `props` onto the `<svg>`, with attributes in their SVG spelling (`class`, `stroke-width`), and accept the `typescript`, `output.exportType` and `output.expandProps` options.

  ```ts
  import { transform } from "@svgt/core";

  transform(svg, "preact");
  transform(svg, "solid");
  ```

  The CLI accepts `--framework preact` and `--framework solid`.

### Patch Changes

- Updated dependencies [3c2af72]
- Updated dependencies [3c2af72]
  - @svgt/core@0.2.0
