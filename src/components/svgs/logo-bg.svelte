<script lang="ts">
  import type { SVGAttributes } from "svelte/elements";

  let props: SVGAttributes<SVGSVGElement> = $props();

  const uid = $props.id();
  const bgId = `${uid}-bg`;
</script>

<svg
  viewBox="0 0 512 512"
  fill="none"
  xmlns="http://www.w3.org/2000/svg"
  {...props}
>
  <defs>
    <radialGradient
      id={bgId}
      cx="50%"
      cy="50%"
      r="100%"
      fx="50%"
      fy="0%"
      gradientUnits="objectBoundingBox"
    >
      <stop class="stop-start" />
      <stop class="stop-end" offset="1" />
    </radialGradient>
  </defs>
  <rect
    class="tile"
    x="8"
    y="8"
    width="496"
    height="496"
    rx="120"
    fill="url(#{bgId})"
    stroke-width="16"
  />
  <svg width="400" height="400" viewBox="0 0 24 24" x="56" y="56">
    <path
      class="glyph"
      fill-rule="evenodd"
      d="M9.84 2.741q-.138.143-.253.294q-.197-.084-.413-.145q-1.243-.346-2.349.318T5.439 5.131q-.029.132-.047.261q-.129.018-.261.047q-1.259.279-1.923 1.386T2.89 9.174q.061.216.145.413q-.151.115-.294.253q-.918.885-.918 2.16t.918 2.16q.143.138.294.253q-.084.197-.145.413q-.346 1.243.318 2.349t1.923 1.386q.132.029.261.047q.018.129.047.261q.279 1.259 1.386 1.923t2.349.318q.216-.061.413-.145q.115.151.253.294q.885.918 2.16.918t2.16-.918q.138-.143.253-.294q.197.084.413.144q1.243.347 2.349-.317t1.386-1.923q.029-.132.047-.261q.129-.018.261-.047q1.259-.279 1.923-1.386t.318-2.349q-.061-.216-.145-.413q.151-.115.294-.253q.918-.885.918-2.16t-.918-2.16q-.143-.138-.294-.253q.084-.197.145-.413q.346-1.243-.318-2.349t-1.923-1.386q-.132-.029-.261-.047q-.018-.129-.047-.261q-.279-1.259-1.386-1.923t-2.349-.318q-.216.061-.413.145q-.115-.151-.253-.294q-.885-.918-2.16-.918t-2.16.918"
    />
  </svg>
</svg>

<style>
  /* Light: white tile on the neutral-100 sidebar. */
  .stop-start {
    stop-color: #ffffff;
  }
  .stop-end {
    stop-color: #f0f0f0;
  }
  .tile {
    stroke: #e5e5e5; /* neutral-200 */
  }
  .glyph {
    fill: #262626; /* neutral-800 */
  }

  /* Dark: lifted tile on the neutral-900 sidebar. */
  :global(.dark) .stop-start {
    stop-color: #2e2e2e;
  }
  :global(.dark) .stop-end {
    stop-color: #222222;
  }
  :global(.dark) .tile {
    stroke: #3a3a3a;
  }
  :global(.dark) .glyph {
    fill: #d4d4d4; /* neutral-300 */
  }

  /*
    mode-watcher sets `* { transition: none !important }` while toggling;
    these selectors are more specific, so !important lets them through.
  */
  .stop-start,
  .stop-end {
    transition: stop-color 400ms cubic-bezier(0.4, 0, 0.2, 1) !important;
  }
  .tile {
    transition: stroke 400ms cubic-bezier(0.4, 0, 0.2, 1) !important;
  }
  .glyph {
    /* Slight delay so the glyph settles after the tile. */
    transition: fill 400ms cubic-bezier(0.4, 0, 0.2, 1) 60ms !important;
  }

  @media (prefers-reduced-motion: reduce) {
    .stop-start,
    .stop-end,
    .tile,
    .glyph {
      transition: none !important;
    }
  }
</style>
