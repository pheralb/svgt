<script lang="ts">
  import SwitchOption from "./switch-option.svelte";
  import { getPlayground } from "@/components/playground/playground.svelte";

  const playground = getPlayground();

  const description = $derived.by(() => {
    if (playground.framework === "vue") return "Vue output has no script";
    if (playground.framework === "angular")
      return "Angular is always TypeScript";
    return "Typed props and imports";
  });
</script>

<SwitchOption
  label="TypeScript"
  {description}
  disabled={!playground.typescriptOption}
  bind:checked={
    () => playground.typescriptShown,
    (value: boolean) => (playground.typescript = value)
  }
/>
