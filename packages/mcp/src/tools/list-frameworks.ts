import type { ToolMetadata } from "xmcp";

import { readOnly } from "../functions/annotations";
import { FRAMEWORK_IDS, FRAMEWORKS, fileName } from "@svgt/core/frameworks";

export const metadata: ToolMetadata = {
  name: "list-frameworks",
  description:
    "List the supported frameworks, their file names and whether each takes the typescript option.",
  annotations: readOnly("List supported frameworks"),
};

export default function listFrameworks() {
  const lines = FRAMEWORK_IDS.map((id) => {
    const { label, typescriptOption } = FRAMEWORKS[id];
    const files = typescriptOption
      ? [...new Set([fileName(id, "Icon", true), fileName(id, "Icon", false)])]
      : [fileName(id, "Icon")];
    return `- ${id} (${label}): typescript option ${typescriptOption ? "yes" : "no"}; file ${files.join(" / ")}`;
  });
  return lines.join("\n");
}
