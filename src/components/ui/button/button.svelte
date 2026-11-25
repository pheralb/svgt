<script lang="ts">
  import type { ComponentProps } from "svelte";

  import { cn } from "@/utils/cn";
  import { Button as ButtonPrimitive } from "@ui-sdk/svelte/button";

  import {
    buttonVariants,
    type ButtonSize,
    type ButtonVariant,
  } from "./variants";

  let {
    class: className,
    variant,
    size,
    ...rest
  }: ComponentProps<typeof ButtonPrimitive> & {
    variant?: ButtonVariant;
    size?: ButtonSize;
  } = $props();
</script>

<ButtonPrimitive
  class={cn(buttonVariants({ variant, size }), className)}
  {...rest}
/>
