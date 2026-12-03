---
"@svgt/core": minor
---

Add `exportTypeOption` and `expandPropsOption` to `FRAMEWORKS`, next to `typescriptOption`. They tell whether a framework uses `output.exportType` (React, Web Components) and `output.expandProps` (React, Svelte, Astro), so tools built on `@svgt/core` can show or validate those options.

```ts
import { FRAMEWORKS } from "@svgt/core/frameworks";

FRAMEWORKS.react.exportTypeOption; // true
FRAMEWORKS.vue.expandPropsOption; // false
```
