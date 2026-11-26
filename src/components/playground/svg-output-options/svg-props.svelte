<script lang="ts">
  import XIcon from "@lucide/svelte/icons/x";
  import PlusIcon from "@lucide/svelte/icons/plus";

  import { Input } from "@/components/ui/input";
  import { Button } from "@/components/ui/button";
  import { getPlayground } from "@/components/playground/playground.svelte";

  const playground = getPlayground();

  const id = $props.id();
</script>

<div
  role="group"
  aria-labelledby="{id}-label"
  aria-describedby="{id}-hint"
  class="flex flex-col gap-1.5"
>
  <div class="flex min-h-10 flex-col justify-center gap-1">
    <span
      id="{id}-label"
      class="text-sm leading-none text-neutral-900 dark:text-neutral-50"
    >
      SVG Props
    </span>
    <p id="{id}-hint" class="text-xs text-neutral-600 dark:text-neutral-400">
      Set attributes on the &lt;svg&gt;. An empty value removes it.
    </p>
  </div>

  <div class="flex flex-col gap-1.5">
    {#if playground.svgProps.length > 0}
      <ul class="flex flex-col gap-2">
        {#each playground.svgProps as row, index (row.id)}
          <li class="flex items-center gap-2">
            <Input
              bind:value={row.name}
              aria-label="Name of prop {index + 1}"
              placeholder="aria-hidden"
              spellcheck="false"
              autocapitalize="none"
              autocomplete="off"
              class="font-mono"
            />
            <Input
              bind:value={row.value}
              aria-label="Value of prop {index + 1}"
              placeholder="Remove"
              spellcheck="false"
              autocapitalize="none"
              autocomplete="off"
              class="font-mono"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Delete prop {index + 1}"
              onclick={() => playground.removeSvgProp(row.id)}
            >
              <XIcon aria-hidden="true" size={14} />
            </Button>
          </li>
        {/each}
      </ul>
    {/if}
    <Button
      type="button"
      variant="outline"
      size="sm"
      class="self-start"
      onclick={() => playground.addSvgProp()}
    >
      <PlusIcon aria-hidden="true" size={14} />
      <span>Add prop</span>
    </Button>
  </div>
</div>
