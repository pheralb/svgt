<script lang="ts">
  import { Label } from "@/components/ui/label";
  import { Switch } from "@/components/ui/switch";

  interface Props {
    label: string;
    description: string;
    checked: boolean;
    disabled?: boolean;
  }

  let {
    label,
    description,
    checked = $bindable(),
    disabled = false,
  }: Props = $props();

  const id = $props.id();
</script>

<div class="flex min-h-10 items-center justify-between gap-6">
  <div class="flex flex-col gap-1">
    <Label for={id} class="font-normal">{label}</Label>
    <p id="{id}-hint" class="text-xs text-neutral-600 dark:text-neutral-400">
      {description}
    </p>
  </div>
  <Switch {id} aria-describedby="{id}-hint" {disabled} bind:checked />
</div>
