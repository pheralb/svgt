import { inspectTypes, packageVersion, writeGenerated } from "./generator.ts";

const inspector = inspectTypes(`
import type { JSX } from "@solidjs/web";
export type Elements = JSX.SVGElementTags;
`);
const { checker } = inspector;

// `prop:*` keys (DOM properties) are left out: the checker accepts them.
const isAttribute = (name: string) => !name.startsWith("prop:");

/** Element → [props type, prop names]. Solid types each element on its own. */
const elements = new Map<string, [string, string[]]>(
  checker
    .getPropertiesOfType(inspector.exported("Elements"))
    .map((symbol): [string, [string, string[]]] => {
      const type = checker.getTypeOfSymbol(symbol);
      return [
        symbol.name,
        [
          checker.typeToString(type),
          inspector.propNames(type).filter(isAttribute),
        ],
      ];
    })
    .sort(([a], [b]) => a.localeCompare(b)),
);

const lists = [...elements.values()].map(([, props]) => props);
const all = [...new Set(lists.flat())].sort();
const shared = all.filter((name) =>
  lists.every((props) => props.includes(name)),
);
const sharedSet = new Set(shared);

const version = `@solidjs/web@${packageVersion("@solidjs/web")}`;
writeGenerated(
  "solid-svg-attributes.ts",
  "generate-solid-svg-attributes.ts",
  version,
  `/** Intrinsic SVG elements → the props type Solid declares for them. */
export const SOLID_SVG_ELEMENTS: ReadonlyMap<string, string> = new Map(
  ${JSON.stringify([...elements].map(([name, [type]]) => [name, type]))},
);

/** Prop names every SVG element accepts. */
export const SOLID_SVG_SHARED_ATTRIBUTES: ReadonlySet<string> = new Set(
  ${JSON.stringify(shared.join(" "))}.split(" "),
);

/** Prop names each SVG element accepts besides the shared ones. */
export const SOLID_SVG_ELEMENT_ATTRIBUTES: ReadonlyMap<
  string,
  ReadonlySet<string>
> = new Map(
  (${JSON.stringify(
    [...elements].map(([name, [, props]]) => [
      name,
      props.filter((prop) => !sharedSet.has(prop)).join(" "),
    ]),
  )} as const).map(([name, props]) => [name, new Set(props.split(" "))]),
);

/** Prop names accepted by any SVG element. */
export const SOLID_SVG_ATTRIBUTES: ReadonlySet<string> = new Set(
  ${JSON.stringify(all.join(" "))}.split(" "),
);
`,
);

console.log(
  `solid-svg-attributes: ${elements.size} elements, ${all.length} attributes, ${shared.length} shared (${version})`,
);
