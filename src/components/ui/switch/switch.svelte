<script lang="ts">
  import type { ComponentProps } from "svelte";
  import { Switch, SwitchThumb } from "@ui-sdk/svelte/switch";

  import { cn } from "@/utils/cn";

  let {
    class: className,
    checked = $bindable(),
    ...rest
  }: ComponentProps<typeof Switch> = $props();
</script>

<Switch
  bind:checked
  class={cn(
    "relative after:absolute after:-inset-x-1 after:-inset-y-1.5 after:content-['']",
    "inline-flex h-[1.15rem] w-8 shrink-0 items-center rounded-full border border-transparent shadow-xs transition-colors outline-none focus-visible:ring-3 focus-visible:ring-neutral-400/50 data-checked:bg-neutral-900 data-disabled:cursor-not-allowed data-disabled:opacity-50 data-unchecked:bg-neutral-200 dark:focus-visible:ring-neutral-500/50 dark:data-checked:bg-neutral-200 dark:data-unchecked:bg-white/15",
    className,
  )}
  {...rest}
>
  <SwitchThumb
    class="pointer-events-none block size-4 rounded-full bg-white ring-0 transition-transform data-checked:translate-x-[calc(100%-2px)] data-unchecked:translate-x-0 motion-reduce:transition-none dark:data-checked:bg-neutral-900 dark:data-unchecked:bg-neutral-200"
  />
</Switch>
