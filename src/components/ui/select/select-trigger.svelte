<script lang="ts">
  import type { ComponentProps } from "svelte";

  import { cn } from "@/utils/cn";
  import ChevronDownIcon from "@lucide/svelte/icons/chevron-down";
  import { SelectTrigger, SelectValue } from "@ui-sdk/svelte/select";

  let { class: className, ...rest }: ComponentProps<typeof SelectTrigger> =
    $props();
</script>

<SelectTrigger
  class={cn(
    "inline-flex h-8 min-w-0 cursor-pointer items-center justify-between gap-2 rounded-lg border border-neutral-300 bg-white pr-2 pl-2.5 text-sm text-neutral-950 shadow-xs transition-[color,box-shadow] outline-none hover:border-neutral-400 focus-visible:border-neutral-500 focus-visible:ring-2 focus-visible:ring-neutral-500 data-disabled:cursor-not-allowed data-disabled:opacity-50 data-placeholder:text-neutral-500 dark:border-neutral-700 dark:bg-white/4.5 dark:text-neutral-50 dark:hover:border-neutral-600 dark:focus-visible:border-neutral-400 dark:focus-visible:ring-neutral-400 dark:data-placeholder:text-neutral-400",
    className,
  )}
  {...rest}
>
  <SelectValue class="truncate" />
  <ChevronDownIcon
    aria-hidden="true"
    size={14}
    class="shrink-0 text-neutral-500 dark:text-neutral-400"
  />
</SelectTrigger>
