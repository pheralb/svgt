<script lang="ts">
  import type { HTMLAnchorAttributes } from "svelte/elements";

  let {
    href,
    target = "_blank",
    children,
    ...rest
  }: Omit<HTMLAnchorAttributes, "rel"> = $props();
</script>

<a {href} {target} rel="external noopener noreferrer" {...rest}>
  {@render children?.()}
</a>
