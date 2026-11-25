<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";

  import { cn } from "@/utils/cn";

  let {
    class: className,
    children,
    ...rest
  }: HTMLAttributes<HTMLElement> = $props();
</script>

<header
  class={cn(
    "border-b border-neutral-200 dark:border-neutral-800",
    "flex min-h-12 shrink-0 flex-wrap items-center justify-between gap-2 py-1.5 pr-3 pl-4",
    className,
  )}
  {...rest}
>
  {@render children?.()}
</header>
