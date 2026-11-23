import {
  assertSameProps,
  elementsTypedAs,
  inspectTypes,
  packageVersion,
  writeGenerated,
} from "./generator.ts";

const inspector = inspectTypes(`
import type { JSX, SVGProps } from "react";
export type Props = SVGProps<SVGSVGElement>;
export type Elements = JSX.IntrinsicElements;
`);

const elementsType = inspector.exported("Elements");
const elements = elementsTypedAs(inspector, elementsType, "SVGProps");
const attributes = inspector.propNames(inspector.exported("Props"));

assertSameProps(inspector, elementsType, elements.keys(), attributes);

const version = `@types/react@${packageVersion("@types/react")}`;
writeGenerated(
  "react-svg-attributes.ts",
  "generate-react-svg-attributes.ts",
  version,
  `/** Intrinsic SVG elements → the props type React declares for them. */
export const REACT_SVG_ELEMENTS: ReadonlyMap<string, string> = new Map(
  ${JSON.stringify([...elements])},
);

/** Prop names of \`SVGProps<SVGSVGElement>\` (the same for every SVG element). */
export const REACT_SVG_ATTRIBUTES: ReadonlySet<string> = new Set(
  ${JSON.stringify(attributes.join(" "))}.split(" "),
);
`,
);

console.log(
  `react-svg-attributes: ${elements.size} elements, ${attributes.length} attributes (${version})`,
);
