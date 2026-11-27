<script lang="ts">
  import type { ComponentProps } from "svelte";

  import { Drawer } from "@ui-sdk/svelte/drawer";

  let {
    side = "right",
    open = $bindable(),
    ...rest
  }: ComponentProps<typeof Drawer> = $props();
</script>

<Drawer {side} bind:open {...rest} />
