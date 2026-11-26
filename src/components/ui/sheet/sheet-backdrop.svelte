<script lang="ts">
  import type { ComponentProps } from "svelte";

  import { cn } from "@/utils/cn";
  import { DrawerBackdrop } from "@ui-sdk/svelte/drawer";

  let { class: className, ...rest }: ComponentProps<typeof DrawerBackdrop> =
    $props();
</script>

<DrawerBackdrop
  data-slot="sheet-overlay"
  class={cn(
    "fixed inset-0 isolate z-50 bg-neutral-950/20 supports-backdrop-filter:backdrop-blur-xs dark:bg-black/50",
    className,
  )}
  {...rest}
/>
