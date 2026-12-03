import { describe, expectTypeOf, test } from "vitest";

import {
  transform,
  type BaseTransformOptions,
  type FrameworkOptions,
  type TransformOptions,
} from "../src";

describe("FrameworkOptions", () => {
  test("only frameworks that emit JS or TS take the typescript option", () => {
    expectTypeOf<FrameworkOptions<"react">>().toEqualTypeOf<TransformOptions>();
    expectTypeOf<
      FrameworkOptions<"preact">
    >().toEqualTypeOf<TransformOptions>();
    expectTypeOf<FrameworkOptions<"solid">>().toEqualTypeOf<TransformOptions>();
    expectTypeOf<
      FrameworkOptions<"svelte">
    >().toEqualTypeOf<TransformOptions>();
    expectTypeOf<FrameworkOptions<"astro">>().toEqualTypeOf<TransformOptions>();
    expectTypeOf<
      FrameworkOptions<"web-components">
    >().toEqualTypeOf<TransformOptions>();

    expectTypeOf<
      FrameworkOptions<"vue">
    >().toEqualTypeOf<BaseTransformOptions>();
    expectTypeOf<
      FrameworkOptions<"angular">
    >().toEqualTypeOf<BaseTransformOptions>();
  });
});

describe("transform", () => {
  test("returns a string", () => {
    expectTypeOf(transform).returns.toBeString();
  });

  test("accepts typescript where it applies", () => {
    expectTypeOf(transform).toBeCallableWith("<svg />", "react", {
      typescript: false,
    });
  });

  test("rejects typescript for Vue and Angular", () => {
    // @ts-expect-error Vue output does not depend on `typescript`.
    transform("<svg />", "vue", { typescript: false });
    // @ts-expect-error Angular components are always TypeScript.
    transform("<svg />", "angular", { typescript: false });
  });
});
