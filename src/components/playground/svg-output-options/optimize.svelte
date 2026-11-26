<script lang="ts">
  import SwitchOption from "./switch-option.svelte";
  import { getPlayground } from "@/components/playground/playground.svelte";

  const playground = getPlayground();

  let failed = $state(false);
</script>

<SwitchOption
  label="Optimize with SVGO"
  description={failed
    ? "SVGO could not be loaded, try again."
    : "Optimize with Preset-Default."}
  loading={playground.loadingOptimizer}
  bind:checked={
    () => playground.optimize,
    (value: boolean) => {
      failed = false;
      playground.setOptimize(value).catch(() => (failed = true));
    }
  }
/>
