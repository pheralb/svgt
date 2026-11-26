<script lang="ts">
  import { cn } from "@/utils/cn";
  import { Label } from "@/components/ui/label";
  import { Switch } from "@/components/ui/switch";

  interface Props {
    label: string;
    description: string;
    checked: boolean;
    disabled?: boolean;
    loading?: boolean;
  }

  let {
    label,
    description,
    checked = $bindable(),
    disabled = false,
    loading = false,
  }: Props = $props();

  const id = $props.id();
</script>

<div
  class={cn(
    "flex min-h-10 items-center justify-between gap-6",
    loading && "cursor-wait",
  )}
>
  <div class="flex flex-col gap-1">
    <Label for={id} class={cn("font-normal", loading && "cursor-wait")}>
      {label}
    </Label>
    <p id="{id}-hint" class="text-xs text-neutral-600 dark:text-neutral-400">
      {description}
    </p>
  </div>
  <Switch
    {id}
    aria-describedby="{id}-hint"
    aria-busy={loading || undefined}
    disabled={disabled || loading}
    bind:checked
  />
</div>
