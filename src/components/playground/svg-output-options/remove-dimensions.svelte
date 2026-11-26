<script lang="ts">
  import SwitchOption from "./switch-option.svelte";
  import { getPlayground } from "@/components/playground/playground.svelte";

  const playground = getPlayground();
</script>

<SwitchOption
  label="Remove width/height"
  description="Size the icon with CSS instead"
  bind:checked={playground.removeDimensions}
/>
