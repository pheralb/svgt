import {
  assertSameProps,
  elementsTypedAs,
  inspectTypes,
  packageVersion,
  writeGenerated,
} from "./generator.ts";

const inspector = inspectTypes(`
import type { JSX, SVGAttributes } from "preact";
export type Props = SVGAttributes<SVGSVGElement>;
export type Elements = JSX.IntrinsicSVGElements;
`);

const elementsType = inspector.exported("Elements");
const elements = elementsTypedAs(inspector, elementsType, "SVGAttributes");
const attributes = inspector.propNames(inspector.exported("Props"));

assertSameProps(inspector, elementsType, elements.keys(), attributes);

const version = `preact@${packageVersion("preact")}`;
writeGenerated(
  "preact-svg-attributes.ts",
  "generate-preact-svg-attributes.ts",
  version,
  `/** Intrinsic SVG elements → the props type Preact declares for them. */
export const PREACT_SVG_ELEMENTS: ReadonlyMap<string, string> = new Map(
  ${JSON.stringify([...elements])},
);

/**
 * Prop names of \`SVGAttributes<SVGSVGElement>\` (the same for every SVG
 * element). Preact declares both spellings: \`strokeWidth\` and \`stroke-width\`.
 */
export const PREACT_SVG_ATTRIBUTES: ReadonlySet<string> = new Set(
  ${JSON.stringify(attributes.join(" "))}.split(" "),
);
`,
);

console.log(
  `preact-svg-attributes: ${elements.size} elements, ${attributes.length} attributes (${version})`,
);
