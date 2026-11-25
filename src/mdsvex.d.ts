// Markdown documents compiled by the mdsvex Vite plugin:
declare module "*.md" {
  export const metadata: Record<string, unknown> | undefined;
  export const plugin_data: import("mdsvex").PluginData | undefined;
  const component: import("svelte").Component;
  export default component;
}
