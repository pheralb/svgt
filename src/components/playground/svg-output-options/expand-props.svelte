<script lang="ts">
  import type { ExpandProps } from "@svgt/core";

  import * as Select from "@/components/ui/select";
  import { FRAMEWORKS } from "@svgt/core/frameworks";
  import { getPlayground } from "@/components/playground/playground.svelte";

  const playground = getPlayground();

  const id = $props.id();

  const OPTIONS = [
    { value: "start", label: "Start" },
    { value: "end", label: "End" },
    { value: "none", label: "None" },
  ] as const;

  type OptionValue = (typeof OPTIONS)[number]["value"];

  const toOption = (value: ExpandProps): OptionValue => value || "none";
  const fromOption = (value: string | null): ExpandProps =>
    value === "start" || value === "end" ? value : false;

  const description = $derived(
    playground.expandPropsOption
      ? "Add {...props} to the <svg>."
      : `${FRAMEWORKS[playground.framework].label} doesn't spread props.`,
  );
</script>

<div class="flex min-h-10 items-center justify-between gap-6">
  <div class="flex flex-col gap-1">
    <span
      id="{id}-label"
      class="text-sm leading-none text-neutral-900 dark:text-neutral-50"
    >
      Expand props
    </span>
    <p id="{id}-hint" class="text-xs text-neutral-600 dark:text-neutral-400">
      {description}
    </p>
  </div>
  <Select.Root
    items={[...OPTIONS]}
    disabled={!playground.expandPropsOption}
    bind:value={
      () => toOption(playground.expandProps),
      (value: string | null) => (playground.expandProps = fromOption(value))
    }
  >
    <Select.Trigger
      aria-labelledby="{id}-label"
      aria-describedby="{id}-hint"
      class="w-24 shrink-0"
    />
    <Select.Content align="end">
      {#each OPTIONS as option (option.value)}
        <Select.Item value={option.value}>{option.label}</Select.Item>
      {/each}
    </Select.Content>
  </Select.Root>
</div>
