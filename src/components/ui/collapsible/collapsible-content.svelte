<script lang="ts">
  import type { ComponentProps } from "svelte";

  import { cn } from "@/utils/cn";
  import { CollapsiblePanel } from "@ui-sdk/svelte/collapsible";

  let { class: className, ...rest }: ComponentProps<typeof CollapsiblePanel> =
    $props();
</script>

<CollapsiblePanel
  class={cn(
    "h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 ease-out data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none",
    className,
  )}
  {...rest}
/>
