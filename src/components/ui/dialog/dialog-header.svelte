<script lang="ts">
  import type { HTMLAttributes } from "svelte/elements";

  import { cn } from "@/utils/cn";

  let {
    class: className,
    children,
    ...rest
  }: HTMLAttributes<HTMLDivElement> = $props();
</script>

<div
  data-slot="dialog-header"
  class={cn("flex flex-col gap-2", className)}
  {...rest}
>
  {@render children?.()}
</div>
