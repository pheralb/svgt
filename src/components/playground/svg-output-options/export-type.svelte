<script lang="ts">
  import type { ExportType } from "@svgt/core";

  import * as Select from "@/components/ui/select";
  import { FRAMEWORKS } from "@svgt/core/frameworks";
  import { getPlayground } from "@/components/playground/playground.svelte";

  const playground = getPlayground();

  const id = $props.id();

  const OPTIONS: { value: ExportType; label: string }[] = [
    { value: "default", label: "Default" },
    { value: "directly", label: "Directly" },
  ];

  const description = $derived.by(() => {
    if (!playground.exportTypeOption)
      return `${FRAMEWORKS[playground.framework].label} has its own export.`;
    return playground.exportType === "directly"
      ? "export const …"
      : "export default …";
  });
</script>

<div class="flex min-h-10 items-center justify-between gap-6">
  <div class="flex flex-col gap-1">
    <span
      id="{id}-label"
      class="text-sm leading-none text-neutral-900 dark:text-neutral-50"
    >
      Export type
    </span>
    <p id="{id}-hint" class="text-xs text-neutral-600 dark:text-neutral-400">
      {description}
    </p>
  </div>
  <Select.Root
    items={OPTIONS}
    disabled={!playground.exportTypeOption}
    bind:value={
      () => playground.exportType,
      (value: ExportType | null) => (playground.exportType = value ?? "default")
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
