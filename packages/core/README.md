# svgt

A zero-dependency library to transform SVG into components for React, Svelte, Vue, Angular, Astro and Web Components.

## Installation

```bash
npm i svgt
```

## Usage

Import `transform()` and pass it an SVG string and a framework. It returns the component's source code as a string.

```ts
import { transform } from "svgt";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>`;

transform(svg, "react", { output: { name: "ArrowLeft" } });
```

### Import a single framework

The main entry point includes every framework. To bundle only one, import `transform()` from its entry point, which takes no `framework` argument:

```ts
import { transform } from "svgt/react";

transform(svg, { output: { name: "ArrowLeft" } });
```

| Framework      | `framework` value  | Entry point           |
| -------------- | ------------------ | --------------------- |
| React          | `"react"`          | `svgt/react`          |
| Svelte         | `"svelte"`         | `svgt/svelte`         |
| Vue            | `"vue"`            | `svgt/vue`            |
| Angular        | `"angular"`        | `svgt/angular`        |
| Astro          | `"astro"`          | `svgt/astro`          |
| Web Components | `"web-components"` | `svgt/web-components` |

### Framework details

`svgt/frameworks` describes each framework without importing any transformer. Use it to build a framework picker or to name the generated file:

```ts
import {
  FRAMEWORKS,
  FRAMEWORK_IDS,
  fileName,
  isFramework,
} from "svgt/frameworks";

FRAMEWORK_IDS; // ["react", "svelte", "vue", "angular", "astro", "web-components"]
FRAMEWORKS.vue.label; // "Vue"
FRAMEWORKS.vue.typescriptOption; // false

fileName("react", "arrow-left"); // "ArrowLeft.tsx (tsx)"
fileName("react", "arrow-left", false); // "ArrowLeft.jsx (jsx)"
fileName("angular", "ArrowLeft"); // "arrow-left.component.ts"
```

| Export                                  | Description                                                                                                               |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `FRAMEWORK_IDS`                         | Every `framework` value, in display order.                                                                                |
| `FRAMEWORKS`                            | Each framework's `label`, whether it accepts the `typescript` option (`typescriptOption`) and its `fileName()`.           |
| `fileName(framework, name, typescript)` | File name for a component, with `name` in PascalCase first. `typescript` defaults to `true`. The CLI uses the same names. |
| `isFramework(value)`                    | Whether a string is a `framework` value. Narrows it to the `Framework` type.                                              |

## CLI

You can use the `svgt` command to convert SVG files. It requires Node.js v20 or later.

- Convert a single SVG file. This writes `ArrowLeft.tsx` to the current folder:

```bash
npx svgt arrow-left.svg --framework react
```

- Convert a single SVG file and write it to a folder:

```bash
npx svgt arrow-left.svg --framework react --out src/components
```

- Convert every SVG file in a folder, including its subfolders:

```bash
npx svgt icons/ --framework svelte --out src/lib/icons
```

| Option                     | Description                                                                                               |
| -------------------------- | --------------------------------------------------------------------------------------------------------- |
| `-f`, `--framework <name>` | Required. One of the `framework` values above.                                                            |
| `-o`, `--out <folder>`     | Folder to write the components to. Defaults to the current folder.                                        |
| `-n`, `--name <name>`      | Component name, for a single SVG only. Defaults to the file name in PascalCase, or `SvgIcon` from stdin.  |
| `--js`                     | Output JavaScript instead of TypeScript. Not available for Vue and Angular.                               |
| `--no-dimensions`          | Remove `width` and `height` from the root `<svg>`.                                                        |
| `--svg-prop <name=value>`  | Set an attribute on the root `<svg>`. Repeat it for more attributes. A bare `name` removes the attribute. |
| `--force`                  | Overwrite existing files without asking.                                                                  |
| `-h`, `--help`             | Show the help.                                                                                            |
| `-v`, `--version`          | Show the version.                                                                                         |

> Files are named after each framework's convention: `ArrowLeft.tsx`, `ArrowLeft.svelte`, `ArrowLeft.vue`, `ArrowLeft.astro`, `arrow-left.component.ts` (Angular) and `arrow-left.ts` (Web Components). If an SVG fails to parse, or two SVGs in different subfolders would write the same file, that SVG is skipped, the others are still written and the command exits with code 1.

## What each framework outputs

### React

A function component that spreads `props` onto the `<svg>`. Attributes become JSX props (`class` to `className`, `stroke-width` to `strokeWidth`) and inline `style` becomes an object.

```tsx
import type { SVGProps } from "react";

const SvgIcon = (props: SVGProps<SVGSVGElement>) => (
  /// <svg ...props></svg>
);

export default SvgIcon;
```

### Svelte

A Svelte 5 component that reads `$props()` and spreads them onto the `<svg>`.

```svelte
<script lang="ts">
  import type { SVGAttributes } from "svelte/elements";

  let props: SVGAttributes<SVGSVGElement> = $props();
</script>

<svg {...props}>
  <!-- ... -->
</svg>
```

### Vue

A single-file component with only a `<template>`, so attributes fall through to the `<svg>`. Inner `<style>` and `<script>` tags are printed as `<component is="style">` and `<component is="script">`, because Vue doesn't allow them in a template.

```vue
<template>
  <svg>
    <!-- ... -->
  </svg>
</template>
```

### Angular

A standalone component with `OnPush` change detection. Its host element uses `display: contents`, so it doesn't add a box around the `<svg>`. With the default name, the class is `SvgIconComponent` and the selector is `svg-icon`.

```ts
import { ChangeDetectionStrategy, Component } from "@angular/core";

@Component({
  selector: "svg-icon",
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { style: "display: contents" },
  template: `
    <svg>
      <!-- ... -->
    </svg>
  `,
})
export class SvgIconComponent {}
```

### Astro

A component that spreads `Astro.props` onto the `<svg>`. Inner `<style>` and `<script>` tags get `is:inline` so Astro leaves them as they are instead of scoping or bundling them.

```astro
---
import type { HTMLAttributes } from "astro/types";

type Props = HTMLAttributes<"svg">;

const props = Astro.props;
---

<svg {...props}>
  <!-- ... -->
</svg>
```

### Web Components

A custom element with a shadow root. It forwards `width`, `height`, `fill`, `stroke` and `stroke-width` from the element to the inner `<svg>`, and registers itself unless the tag is already defined. With TypeScript on, it also adds the tag to `HTMLElementTagNameMap`.

```ts
const template = document.createElement("template");
template.innerHTML = `
  <style>:host { display: inline-flex; }</style>
  <svg><!-- ... --></svg>
`;

export class SvgIcon extends HTMLElement {
  static observedAttributes = [
    "width",
    "height",
    "fill",
    "stroke",
    "stroke-width",
  ];

  // ...
}

if (!customElements.get("svg-icon")) {
  customElements.define("svg-icon", SvgIcon);
}
```

```html
<svg-icon width="32" fill="currentColor"></svg-icon>
```

## Options

Every option is optional.

```ts
transform(svg, "react", {
  typescript: true,
  output: {
    name: "ArrowLeft",
    dimensions: true,
    svgProps: {},
  },
});
```

| Option              | Type                      | Default     | Frameworks                           |
| ------------------- | ------------------------- | ----------- | ------------------------------------ |
| `typescript`        | `boolean`                 | `true`      | React, Svelte, Astro, Web Components |
| `output.name`       | `string`                  | `"SvgIcon"` | React, Angular, Web Components       |
| `output.dimensions` | `boolean`                 | `true`      | All                                  |
| `output.svgProps`   | `Record<string, string    | null>`      | `{}`                                 | All |
| `preTransform`      | `(svg: string) => string` | —           | All                                  |

### TypeScript

The output is TypeScript by default. Set `typescript` to `false` to get JavaScript:

```ts
transform(svg, "react", { typescript: false });
```

> Vue and Angular don't accept this option, and passing it is a type error: the Vue component has no `<script>`, and Angular components are always TypeScript.

### Name

`output.name` sets the component name and is converted to PascalCase.

```ts
transform(svg, "angular", { output: { name: "ArrowLeft" } });
```

- **React**: the component is `ArrowLeft`.
- **Angular**: the class is `ArrowLeftComponent` (the suffix is not added twice) and the selector is `arrow-left`.
- **Web Components**: the class is `ArrowLeft` and the tag is `arrow-left`. Custom element names need a hyphen, so a one-word name like `Arrow` gets the tag `svg-arrow`.

> Svelte, Vue and Astro ignore it, because those components take their name from the file they're saved in.

### Dimensions

`output.dimensions` keeps the `width` and `height` attributes of the root `<svg>`. Set it to `false` to remove them, so the icon is sized with CSS:

```ts
transform(svg, "react", {
  output: { dimensions: false },
});
```

### SVG props

`output.svgProps` adds, replaces or removes attributes of the root `<svg>`. A string sets the attribute, and `null` removes it:

```ts
transform(svg, "react", {
  output: {
    svgProps: {
      "aria-hidden": "true",
      "stroke-width": "1.5",
      class: null,
    },
  },
});
```

- Use the SVG attribute names, as in the `.svg` file. Each framework prints them with its own syntax, so `stroke-width` becomes `strokeWidth` in React.
- It runs after `dimensions`, so `{ dimensions: false, svgProps: { width: "1em", height: "1em" } }` replaces the original size with `1em`.
- The values are static strings. Props passed to the component still override them where the framework spreads them onto the `<svg>`.

From the CLI, repeat `--svg-prop`:

```bash
npx svgt icon.svg -f react --svg-prop aria-hidden=true --svg-prop class
```

### Pre-transform

`preTransform` runs on the SVG string before svgt parses it, and returns the SVG string to transform.

- Example with [SVGO](https://github.com/svg/svgo):

```ts
import { optimize } from "svgo";

transform(svg, "react", {
  preTransform: (svg) => optimize(svg, { multipass: true }).data,
});
```

## Errors

`transform()` throws an `Error` prefixed with `[svgt]` when the SVG can't be parsed, such as `[svgt] Unclosed tag <div> (at position 5)`. It also throws when `preTransform` throws (`[svgt] preTransform failed: ...`, with the original error as `cause`) or doesn't return a string, and when `output.svgProps` has an invalid attribute name (`[svgt] Invalid attribute name in svgProps: "1bad"`).

## License

MIT
