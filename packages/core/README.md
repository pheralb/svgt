# svgt

A zero-dependency library to transform SVG into components for React, Svelte, Vue, Angular, Astro and Web Components.

## Installation

```bash
npm i @svgt/core
```

## Usage

Import `transform()` and pass it an SVG string and a framework. It returns the component's source code as a string.

```ts
import { transform } from "@svgt/core";

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>`;

transform(svg, "react", { output: { name: "ArrowLeft" } });
```

### Import a single framework

The main entry point includes every framework. To bundle only one, import `transform()` from its entry point, which takes no `framework` argument:

```ts
import { transform } from "@svgt/core/react";

transform(svg, { output: { name: "ArrowLeft" } });
```

| Framework      | `framework` value  | Entry point                 |
| -------------- | ------------------ | --------------------------- |
| React          | `"react"`          | `@svgt/core/react`          |
| Svelte         | `"svelte"`         | `@svgt/core/svelte`         |
| Vue            | `"vue"`            | `@svgt/core/vue`            |
| Angular        | `"angular"`        | `@svgt/core/angular`        |
| Astro          | `"astro"`          | `@svgt/core/astro`          |
| Web Components | `"web-components"` | `@svgt/core/web-components` |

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
  static observedAttributes = ["width", "height", "fill", "stroke", "stroke-width"];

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
    removeDimensions: false,
  },
});
```

| Option                    | Type      | Default     | Frameworks                           |
| ------------------------- | --------- | ----------- | ------------------------------------ |
| `typescript`              | `boolean` | `true`      | React, Svelte, Astro, Web Components |
| `output.name`             | `string`  | `"SvgIcon"` | React, Angular, Web Components       |
| `output.removeDimensions` | `boolean` | `false`     | All                                  |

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

### Remove dimensions

`output.removeDimensions` removes the `width` and `height` attributes from the root `<svg>`.

```ts
transform(svg, "react", {
  output: { removeDimensions: true },
});
```

## Errors

`transform()` throws an `Error` prefixed with `[svgt]` when the SVG can't be parsed, such as `[svgt] Unclosed tag <div> (at position 5)`.

## License

MIT
