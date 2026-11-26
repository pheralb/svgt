<script lang="ts">
  import SwitchOption from "./switch-option.svelte";
  import { getPlayground } from "@/components/playground/playground.svelte";

  const playground = getPlayground();
</script>

<SwitchOption
  label="Dimensions"
  description="Keep width and height on the <svg>."
  bind:checked={playground.dimensions}
/>
