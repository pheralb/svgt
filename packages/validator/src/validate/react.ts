import { jsxValidator } from "./jsx";
import { checkReactSvgAttributes } from "../svg-attributes/react-svg-attributes";

export const validateReact = jsxValidator(
  "@types/react",
  checkReactSvgAttributes,
);
