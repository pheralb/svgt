<script lang="ts">
  import type { ComponentProps } from "svelte";

  import { cn } from "@/utils/cn";
  import { DialogBackdrop } from "@ui-sdk/svelte/dialog";

  let { class: className, ...rest }: ComponentProps<typeof DialogBackdrop> =
    $props();
</script>

<DialogBackdrop
  data-slot="dialog-overlay"
  class={cn(
    "fixed inset-0 isolate z-50 bg-black/10 supports-backdrop-filter:backdrop-blur-xs dark:bg-black/50",
    "transition-opacity duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] data-ending-style:opacity-0 data-ending-style:duration-100 data-starting-style:opacity-0",
    className,
  )}
  {...rest}
/>
