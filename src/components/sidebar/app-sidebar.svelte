<script lang="ts">
  import { resolve } from "$app/paths";
  import { page } from "$app/state";
  import { MediaQuery } from "svelte/reactivity";

  import { cn } from "@/utils/cn";
  import { globals } from "@/globals";
  import ModeToggle from "@/components/sidebar/mode-toggle.svelte";
  import SoundToggle from "@/components/sidebar/sound-toggle.svelte";

  import * as Tooltip from "@/components/ui/tooltip";
  import type { TooltipContentState } from "@ui-sdk/svelte/tooltip";

  import { Separator } from "@/components/ui/separator";
  import { buttonVariants } from "@/components/ui/button";
  import ExternalLink from "@/components/ui/external-link/external-link.svelte";

  import CodeIcon from "@lucide/svelte/icons/code";
  import BookOpenIcon from "@lucide/svelte/icons/book-open";
  import ArrowUpRightIcon from "@lucide/svelte/icons/arrow-up-right";
  import SquareTerminalIcon from "@lucide/svelte/icons/square-terminal";

  import McpIcon from "@/components/svgs/mcp-icon.svelte";
  import GithubIcon from "@/components/svgs/github-icon.svelte";
  import LogoIconAnimated from "@/components/svgs/logo-bg.svelte";

  const links = [
    { href: resolve("/"), label: "Playground", icon: CodeIcon },
    { href: resolve("/docs"), label: "Library", icon: BookOpenIcon },
    { href: resolve("/docs/cli"), label: "CLI", icon: SquareTerminalIcon },
    { href: resolve("/docs/mcp"), label: "MCP", icon: McpIcon },
  ];

  const iconSize = 18;

  interface TooltipPayload {
    label: string;
    external?: boolean;
  }

  const tooltip = Tooltip.createTooltipController<TooltipPayload>();

  const rail = new MediaQuery("min-width: 48rem", true);

  const isActive = (href: string) =>
    page.url.pathname === href || page.url.pathname === `${href}/`;
</script>

<nav
  aria-label="Main"
  class={cn(
    "relative z-10 flex shrink-0 items-center gap-1",
    "border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900",
    "order-last justify-between border-t px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]",
    "md:order-0 md:w-15 md:flex-col md:justify-start md:border-t-0 md:border-r md:px-0 md:pt-0 md:pb-3",
  )}
>
  <div
    class="relative mb-2 hidden h-12 w-full shrink-0 items-center justify-center md:flex"
  >
    <a href={resolve("/")} aria-label="svgt" class="flex">
      <LogoIconAnimated width={32} height={32} />
    </a>
    <Separator class="absolute inset-x-0 bottom-0 mx-auto w-8" />
  </div>
  <div class="flex gap-1.5 md:flex-col">
    {#each links as link (link.href)}
      {@const active = isActive(link.href)}
      <Tooltip.Trigger
        controller={tooltip}
        payload={{ label: link.label }}
        aria-label={link.label}
        aria-current={active ? "page" : undefined}
        class={cn(
          buttonVariants({ variant: "ghost", size: "icon" }),
          active &&
            "bg-neutral-200 text-neutral-950 dark:bg-neutral-800 dark:text-neutral-50",
        )}
      >
        {#snippet render({ props })}
          <a {...props} href={link.href}>
            <link.icon
              size={iconSize}
              aria-hidden="true"
              width={iconSize}
              height={iconSize}
            />
          </a>
        {/snippet}
      </Tooltip.Trigger>
    {/each}
  </div>
  <div class="flex items-center gap-1 md:mt-auto md:flex-col">
    <Separator class="mb-2 hidden w-8 md:block" />
    <Tooltip.Trigger
      controller={tooltip}
      payload={{ label: "Sounds" }}
      aria-label="Sounds"
    >
      {#snippet render({ props })}
        <SoundToggle {...props} size={iconSize} />
      {/snippet}
    </Tooltip.Trigger>
    <Tooltip.Trigger
      controller={tooltip}
      payload={{ label: "Toggle theme" }}
      aria-label="Toggle theme"
    >
      {#snippet render({ props })}
        <ModeToggle {...props} size={iconSize} />
      {/snippet}
    </Tooltip.Trigger>
    <Tooltip.Trigger
      controller={tooltip}
      payload={{ label: "GitHub", external: true }}
      aria-label="GitHub"
      class={buttonVariants({ variant: "ghost", size: "icon" })}
    >
      {#snippet render({ props })}
        <ExternalLink {...props} href={globals.githubUrl}>
          <GithubIcon aria-hidden="true" width={iconSize} height={iconSize} />
        </ExternalLink>
      {/snippet}
    </Tooltip.Trigger>
  </div>
  <Tooltip.Root controller={tooltip} type="label">
    <Tooltip.Content
      side={rail.current ? "right" : "top"}
      class="flex items-center gap-1"
    >
      {#snippet children(state: TooltipContentState)}
        {@const payload = state.payload as TooltipPayload | undefined}
        {payload?.label}
        {#if payload?.external}
          <ArrowUpRightIcon size={12} aria-hidden="true" />
        {/if}
      {/snippet}
    </Tooltip.Content>
  </Tooltip.Root>
</nav>
