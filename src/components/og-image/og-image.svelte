<script lang="ts" module>
  import { APP_GLYPH, FRAMEWORK_ICONS, svgDataUri } from "./icons";

  export interface OgImageProps {
    title: string;
    description?: string;
  }

  const APP_LOGO = svgDataUri(APP_GLYPH, "#ffffff", "evenodd");
  const FRAMEWORKS = FRAMEWORK_ICONS.map(({ name, path }) => ({
    name,
    src: svgDataUri(path, "#ffffff"),
  }));
</script>

<script lang="ts">
  let { title, description }: OgImageProps = $props();
</script>

<div
  class="flex h-full w-full flex-col justify-between bg-neutral-950 px-24 pt-24 pb-20 font-sans text-neutral-50"
>
  <div class="flex flex-col gap-4">
    <h1
      class="line-clamp-2 pb-2 font-serif text-7xl leading-[1.15] tracking-tight text-neutral-50"
    >
      {title}
    </h1>
    {#if description}
      <p class="line-clamp-2 max-w-240 text-3xl leading-snug text-neutral-400">
        {description}
      </p>
    {/if}
  </div>

  <div class="flex items-center justify-between">
    <img src={APP_LOGO} alt="" width="64" height="64" class="opacity-25" />
    <div class="flex items-center gap-10">
      {#each FRAMEWORKS as framework (framework.name)}
        <img
          src={framework.src}
          alt={framework.name}
          width="52"
          height="52"
          class="opacity-20"
        />
      {/each}
    </div>
  </div>
</div>
