<script lang="ts">
  import type { Component, Snippet } from "svelte";

  import ChevronDownIcon from "@lucide/svelte/icons/chevron-down";

  import { cn } from "@/utils/cn";
  import * as Collapsible from "@/components/ui/collapsible";

  interface Props {
    title: string;
    icon: Component<{ class?: string; "aria-hidden"?: "true" }>;
    summary?: Snippet;
    defaultOpen?: boolean;
    children: Snippet;
    class?: string;
  }

  let {
    title,
    icon: Icon,
    summary,
    defaultOpen = false,
    children,
    class: className,
  }: Props = $props();
</script>

<Collapsible.Root
  {defaultOpen}
  class={cn(
    "bg-neutral-200/20 dark:bg-neutral-800/20",
    "shrink-0 border-t border-neutral-200 dark:border-neutral-800",
  )}
>
  <Collapsible.Trigger
    class={cn(
      "group flex h-11 w-full items-center justify-between gap-2 pr-3 pl-4 text-sm outline-none",
      "hover:bg-neutral-50 focus-visible:bg-neutral-50 dark:hover:bg-white/5 dark:focus-visible:bg-white/5",
    )}
  >
    <span class="flex items-center gap-2 font-medium">
      <Icon
        class="size-4 text-neutral-600 dark:text-neutral-400"
        aria-hidden="true"
      />
      {title}
    </span>
    <span
      class="flex min-w-0 items-center gap-1.5 text-xs text-neutral-500 dark:text-neutral-400"
    >
      {@render summary?.()}
      <ChevronDownIcon
        class="size-3.5 shrink-0 transition-transform group-data-open:rotate-180 motion-reduce:transition-none"
        aria-hidden="true"
      />
    </span>
  </Collapsible.Trigger>
  <Collapsible.Content>
    <div
      class={cn(
        "h-32 overflow-y-auto overscroll-contain pr-4 pb-3.5 pl-10",
        className,
      )}
    >
      {@render children()}
    </div>
  </Collapsible.Content>
</Collapsible.Root>
