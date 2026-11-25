<script lang="ts">
  import type { ComponentProps } from "svelte";
  import { toggleMode } from "mode-watcher";

  import type { ButtonActionDetails } from "@ui-sdk/svelte/button";
  import { Button } from "@/components/ui/button";
  import SunIcon from "@lucide/svelte/icons/sun";
  import MoonIcon from "@lucide/svelte/icons/moon";

  type Props = Omit<ComponentProps<typeof Button>, "size" | "onclick"> & {
    size?: number;
    onclick?: (event: MouseEvent, details: ButtonActionDetails) => unknown;
  };

  let { size = 15, onclick, ...rest }: Props = $props();
</script>

<Button
  variant="ghost"
  size="icon"
  aria-label="Toggle theme"
  {...rest}
  onclick={(event: MouseEvent, details: ButtonActionDetails) => {
    void onclick?.(event, details);
    toggleMode();
  }}
>
  <SunIcon
    {size}
    aria-hidden="true"
    class="scale-100 rotate-0 transition-all! dark:scale-0 dark:-rotate-90"
  />
  <MoonIcon
    {size}
    aria-hidden="true"
    class="absolute scale-0 rotate-90 transition-all! dark:scale-100 dark:rotate-0"
  />
</Button>
