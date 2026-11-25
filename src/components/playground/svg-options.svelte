<script lang="ts">
  import { ChevronDown, SlidersHorizontal } from "@lucide/svelte";

  import { cn } from "@/utils/cn";
  import { Input } from "@/components/ui/input";
  import { Label } from "@/components/ui/label";
  import { Switch } from "@/components/ui/switch";
  import * as Collapsible from "@/components/ui/collapsible";

  import { getPlayground } from "@/components/playground/playground.svelte";

  const playground = getPlayground();
</script>

<Collapsible.Root
  defaultOpen
  class={cn(
    "bg-neutral-100 dark:bg-neutral-800/70",
    "shrink-0 border-t border-neutral-200 dark:border-neutral-800",
  )}
>
  <Collapsible.Trigger
    class="group flex h-11 w-full items-center justify-between gap-2 pr-3 pl-4 text-sm outline-none hover:bg-neutral-50 focus-visible:bg-neutral-50"
  >
    <span class="flex items-center gap-2 font-medium">
      <SlidersHorizontal class="size-4 text-neutral-600" aria-hidden="true" />
      Options
    </span>
    <span class="flex min-w-0 items-center gap-1.5 text-xs text-neutral-500">
      <span class="truncate font-mono">{playground.optionsSummary}</span>
      <ChevronDown
        class="size-3.5 shrink-0 transition-transform group-data-open:rotate-180 motion-reduce:transition-none"
        aria-hidden="true"
      />
    </span>
  </Collapsible.Trigger>
  <Collapsible.Content>
    <div class="flex flex-col gap-1 pr-4 pb-3.5 pl-10">
      <div class="flex min-h-10 items-center justify-between gap-4">
        <Label for="component-name" class="font-normal">Component name</Label>
        <Input
          id="component-name"
          value={playground.nameInput}
          onValueChange={(value: string) => playground.setName(value)}
          onblur={() => playground.name.flush(playground.nameInput)}
          placeholder="SvgIcon"
          spellcheck="false"
          autocomplete="off"
          class="w-44 max-w-[55%] font-mono text-[13px]"
        />
      </div>
      <div class="flex min-h-10 items-center justify-between gap-4">
        <div class="flex flex-col gap-1">
          <Label for="remove-dimensions" class="font-normal">
            Remove width/height
          </Label>
          <p id="remove-dimensions-hint" class="text-xs text-neutral-500">
            Size the icon with CSS instead
          </p>
        </div>
        <Switch
          id="remove-dimensions"
          aria-describedby="remove-dimensions-hint"
          bind:checked={playground.removeDimensions}
        />
      </div>
      <div class="flex min-h-10 items-center justify-between gap-4">
        <div class="flex flex-col gap-1">
          <Label for="typescript" class="font-normal">TypeScript</Label>
          <p id="typescript-hint" class="text-xs text-neutral-500">
            {#if playground.framework === "vue"}
              Vue output has no script
            {:else if playground.framework === "angular"}
              Angular is always TypeScript
            {:else}
              Typed props and imports
            {/if}
          </p>
        </div>
        <Switch
          id="typescript"
          aria-describedby="typescript-hint"
          disabled={!playground.typescriptOption}
          bind:checked={
            () => playground.typescriptShown,
            (value: boolean) => (playground.typescript = value)
          }
        />
      </div>
    </div>
  </Collapsible.Content>
</Collapsible.Root>
