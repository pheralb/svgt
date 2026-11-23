import ts from "typescript";

import {
  assertSameProps,
  elementsTypedAs,
  inspectTypes,
  packageVersion,
  writeGenerated,
} from "./generator.ts";

const inspector = inspectTypes(`
import type { SVGAttributes, SvelteHTMLElements } from "svelte/elements";
export type Props = SVGAttributes<SVGSVGElement>;
export type Elements = SvelteHTMLElements;
`);

const elementsType = inspector.exported("Elements");
const elements = elementsTypedAs(inspector, elementsType, "SVGAttributes");
const props = inspector.propNames(inspector.exported("Props"));
assertSameProps(inspector, elementsType, elements.keys(), props);

const XML_NAMESPACES = new Set(["xlink", "xml", "xmlns"]);
const attributes = props.filter((name) => {
  const colon = name.indexOf(":");
  return colon === -1 || XML_NAMESPACES.has(name.slice(0, colon));
});

const prefixes = inspector.checker
  .getIndexInfosOfType(inspector.exported("Props"))
  .map(({ keyType }) => keyType)
  .filter(
    (type): type is ts.TemplateLiteralType =>
      (type.flags & ts.TypeFlags.TemplateLiteral) !== 0,
  )
  .map((type) => type.texts[0]!)
  .filter(Boolean);

const version = `svelte@${packageVersion("svelte")} (svelte/elements)`;
writeGenerated(
  "svg-attributes.ts",
  "generate-svg-attributes.ts",
  version,
  `/** SVG elements (typed with \`SVGAttributes\`). */
export const SVG_ELEMENTS: ReadonlySet<string> = new Set(
  ${JSON.stringify([...elements.keys()].join(" "))}.split(" "),
);

/** SVG attribute names as written in markup (the same for every element). */
export const SVG_ATTRIBUTES: ReadonlySet<string> = new Set(
  ${JSON.stringify(attributes.join(" "))}.split(" "),
);

/** Any attribute starting with one of these is allowed. */
export const SVG_ATTRIBUTE_PREFIXES: readonly string[] = ${JSON.stringify(prefixes)};
`,
);

console.log(
  `svg-attributes: ${elements.size} elements, ${attributes.length} attributes, prefixes ${JSON.stringify(prefixes)} (${version})`,
);
