<script lang="ts">
  import type { ComponentProps } from "svelte";

  import { cn } from "@/utils/cn";
  import { Input } from "@ui-sdk/svelte/input";

  let {
    class: className,
    value = $bindable(),
    ...rest
  }: ComponentProps<typeof Input> = $props();
</script>

<Input
  bind:value
  class={cn(
    "h-8 w-full min-w-0 rounded-lg border border-neutral-200 bg-white px-2.5 text-sm text-neutral-950 shadow-xs transition-[color,box-shadow] outline-none placeholder:text-neutral-500 focus-visible:border-neutral-400 focus-visible:ring-3 focus-visible:ring-neutral-400/50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/15 dark:bg-white/4.5 dark:text-neutral-50 dark:placeholder:text-neutral-400 dark:focus-visible:border-neutral-500 dark:focus-visible:ring-neutral-500/50",
    className,
  )}
  {...rest}
/>
