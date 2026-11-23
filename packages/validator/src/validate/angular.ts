import { markupInScriptValidator, safe } from "../utils/shared";

export const validateAngular = safe(
  ["oxc-parser"],
  markupInScriptValidator({ typescript: "ts", javascript: "ts" }),
);
