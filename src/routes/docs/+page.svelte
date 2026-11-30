<script lang="ts">
  import { globals } from "@/globals";
  import Seo from "@/components/seo/seo.svelte";
  import Readme from "../../../packages/core/README.md";
</script>

<Seo
  title="Docs - {globals.appTitle}"
  ogTitle="@svgt/core"
  ogSubtitle={globals.coreDescription}
  description={globals.coreDescription}
/>

<Readme />
