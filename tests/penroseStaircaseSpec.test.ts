// Tests for the bounded Penrose Staircase specification.
import { describe, expect, it } from "vitest";
import {
  defaultPenroseStaircaseSpec,
  describeWalkerSpeed,
  penroseStaircaseSpecSchema,
} from "@/lib/exhibits/penroseStaircase/spec";

describe("penroseStaircaseSpecSchema", () => {
  it("accepts the default exhibit specification", () => {
    expect(penroseStaircaseSpecSchema.parse(defaultPenroseStaircaseSpec)).toEqual(
      defaultPenroseStaircaseSpec,
    );
  });

  it("rejects walker speed outside the exhibit limits", () => {
    const result = penroseStaircaseSpecSchema.safeParse({
      ...defaultPenroseStaircaseSpec,
      walkerSpeed: 4,
    });

    expect(result.success).toBe(false);
  });
});

describe("describeWalkerSpeed", () => {
  it("describes slow steady and fast paces", () => {
    expect(describeWalkerSpeed(0.5)).toBe("Slow");
    expect(describeWalkerSpeed(1)).toBe("Steady");
    expect(describeWalkerSpeed(1.8)).toBe("Fast");
  });
});
