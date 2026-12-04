---
"@svgt/core": minor
"@svgt/cli": minor
---

Add Preact and Solid. Both output a function component that spreads `props` onto the `<svg>`, with attributes in their SVG spelling (`class`, `stroke-width`), and accept the `typescript`, `output.exportType` and `output.expandProps` options.

```ts
import { transform } from "@svgt/core";

transform(svg, "preact");
transform(svg, "solid");
```

The CLI accepts `--framework preact` and `--framework solid`.
