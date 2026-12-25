// Domain rules for the Gravity Reversal Room exhibit specification.
import { z } from "zod";

export const EARTH_GRAVITY = 9.8;
export const MINIMUM_GRAVITY = -EARTH_GRAVITY;
export const MAXIMUM_GRAVITY = EARTH_GRAVITY;

// The renderer accepts only bounded values from this schema. Model output must
// pass the same validation before it can influence a future generated exhibit.
export const gravityReversalSpecSchema = z.object({
  templateId: z.literal("gravityReversalRoom"),
  title: z.string().min(1).max(80),
  objectName: z.string().min(1).max(60),
  gravity: z.number().min(MINIMUM_GRAVITY).max(MAXIMUM_GRAVITY),
  revealEnabled: z.boolean(),
});

export type GravityReversalSpec = z.infer<typeof gravityReversalSpecSchema>;

export const defaultGravityReversalSpec: GravityReversalSpec = {
  templateId: "gravityReversalRoom",
  title: "The Chair That Falls Up",
  objectName: "wooden chair",
  gravity: MINIMUM_GRAVITY,
  revealEnabled: false,
};

// Convert the signed exhibit value into a visitor friendly direction label.
export function describeGravity(gravity: number): string {
  if (gravity < 0) {
    return `${Math.abs(gravity).toFixed(1)} upward`;
  }

  if (gravity > 0) {
    return `${gravity.toFixed(1)} downward`;
  }

  return "Weightless";
}
