<script lang="ts">
  import type { ComponentProps } from "svelte";

  import { cn } from "@/utils/cn";
  import { getSounds } from "@/utils/sounds.svelte";

  import { Toggle } from "@ui-sdk/svelte/toggle";
  import { buttonVariants } from "@/components/ui/button";
  import Volume2Icon from "@lucide/svelte/icons/volume-2";
  import VolumeXIcon from "@lucide/svelte/icons/volume-x";

  type Props = Omit<
    ComponentProps<typeof Toggle>,
    "size" | "class" | "pressed" | "onPressedChange"
  > & {
    size?: number;
    class?: string;
  };

  let { size = 15, class: className, ...rest }: Props = $props();

  const sounds = getSounds();

  const onPressedChange = (pressed: boolean) => {
    if (!pressed) sounds.play("toggle-off");
    sounds.set(pressed);
    if (pressed) sounds.play("toggle-on");
  };
</script>

<Toggle
  aria-label="Sounds"
  data-sound="none"
  {...rest}
  pressed={sounds.enabled}
  {onPressedChange}
  class={cn(
    buttonVariants({ variant: "ghost", size: "icon" }),
    "group relative",
    className,
  )}
>
  <Volume2Icon
    {size}
    aria-hidden="true"
    class="scale-0 transition-all! group-data-pressed:scale-100"
  />
  <VolumeXIcon
    {size}
    aria-hidden="true"
    class="absolute scale-100 transition-all! group-data-pressed:scale-0"
  />
</Toggle>
