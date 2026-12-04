import type { PageLoad } from "./$types";

import { plugin_data } from "../../../../packages/mcp/README.md";

export const load: PageLoad = () => ({
  headings: plugin_data?.toc?.headings ?? [],
  docsPage: "mcp" as const,
});
