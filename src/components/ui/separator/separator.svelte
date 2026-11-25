<script lang="ts">
  import type { ComponentProps } from "svelte";

  import { cn } from "@/utils/cn";
  import { Separator } from "@ui-sdk/svelte/separator";

  let {
    class: className,
    orientation = "horizontal",
    ...rest
  }: ComponentProps<typeof Separator> = $props();
</script>

<Separator
  {orientation}
  class={cn(
    "shrink-0 bg-neutral-200 dark:bg-neutral-800",
    orientation === "vertical" ? "w-px self-stretch" : "h-px w-full",
    className,
  )}
  {...rest}
/>
