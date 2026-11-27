<script lang="ts">
  import type { Snippet } from "svelte";
  import type { HTMLTableAttributes } from "svelte/elements";

  interface Props extends HTMLTableAttributes {
    children?: Snippet;
  }

  let { children, ...rest }: Props = $props();
</script>

<!-- Frame keeps the border still while the inner layer scrolls and fades -->
<div class="table-frame">
  <div class="table-scroll">
    <table {...rest}>
      {@render children?.()}
    </table>
  </div>
</div>
