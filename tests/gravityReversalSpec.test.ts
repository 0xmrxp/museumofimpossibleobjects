// Tests for the bounded Gravity Reversal Room specification.
import { describe, expect, it } from "vitest";
import {
  defaultGravityReversalSpec,
  describeGravity,
  gravityReversalSpecSchema,
} from "@/lib/exhibits/gravityReversal/spec";

describe("gravityReversalSpecSchema", () => {
  it("accepts the default exhibit specification", () => {
    expect(gravityReversalSpecSchema.parse(defaultGravityReversalSpec)).toEqual(
      defaultGravityReversalSpec,
    );
  });

  it("rejects gravity outside the exhibit limits", () => {
    const result = gravityReversalSpecSchema.safeParse({
      ...defaultGravityReversalSpec,
      gravity: 20,
    });

    expect(result.success).toBe(false);
  });
});

describe("describeGravity", () => {
  it("describes upward downward and weightless states", () => {
    expect(describeGravity(-9.8)).toBe("9.8 upward");
    expect(describeGravity(9.8)).toBe("9.8 downward");
    expect(describeGravity(0)).toBe("Weightless");
  });
});
