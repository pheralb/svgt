<script lang="ts">
  import type { ComponentProps } from "svelte";
  import { ResizableHandle } from "@ui-sdk/svelte/resizable";

  import { cn } from "@/utils/cn";

  let { class: className, ...rest }: ComponentProps<typeof ResizableHandle> =
    $props();
</script>

<!-- A thin line: the primitive widens its hit area without styles. -->
<ResizableHandle
  class={cn(
    "relative shrink-0 bg-neutral-200 transition-colors outline-none dark:bg-neutral-800",
    "data-[orientation=horizontal]:w-px data-[orientation=vertical]:h-px data-[orientation=vertical]:w-full",
    "data-dragging:bg-neutral-500 data-hovering:bg-neutral-400 dark:data-dragging:bg-neutral-500 dark:data-hovering:bg-neutral-600",
    "focus-visible:bg-neutral-500 focus-visible:ring-3 focus-visible:ring-neutral-400/50",
    "data-disabled:pointer-events-none motion-reduce:transition-none",
    className,
  )}
  {...rest}
/>
