<script lang="ts">
  import type { ComponentProps } from "svelte";
  import CheckIcon from "@lucide/svelte/icons/check";
  import { SelectItem, SelectItemIndicator } from "@ui-sdk/svelte/select";

  import { cn } from "@/utils/cn";

  let {
    class: className,
    children: content,
    ...rest
  }: ComponentProps<typeof SelectItem> = $props();
</script>

<SelectItem
  class={cn(
    "flex h-8 cursor-default items-center justify-between gap-6 rounded-md px-2 outline-none select-none data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-neutral-100 dark:data-highlighted:bg-neutral-800",
    className,
  )}
  {...rest}
>
  {#snippet children(state)}
    <span>{@render content?.(state)}</span>
    <SelectItemIndicator>
      <CheckIcon aria-hidden="true" size={14} />
    </SelectItemIndicator>
  {/snippet}
</SelectItem>
