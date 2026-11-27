import type { PageLoad } from "./$types";

import { plugin_data } from "../../../../packages/cli/README.md";

export const load: PageLoad = () => ({
  headings: plugin_data?.toc?.headings ?? [],
  docsPage: "cli" as const,
});
