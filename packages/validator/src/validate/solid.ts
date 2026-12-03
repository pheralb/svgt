import { jsxValidator } from "./jsx";
import { checkSolidSvgAttributes } from "../svg-attributes/solid-svg-attributes";

export const validateSolid = jsxValidator(
  "@solidjs/web",
  checkSolidSvgAttributes,
);
