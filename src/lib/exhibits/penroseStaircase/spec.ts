// Domain rules for the Penrose Staircase exhibit specification.
import { z } from "zod";

export const MINIMUM_WALKER_SPEED = 0.25;
export const MAXIMUM_WALKER_SPEED = 2;

// The renderer accepts only bounded values from this schema. Future model
// output must pass the same validation before it can select this template.
export const penroseStaircaseSpecSchema = z.object({
  templateId: z.literal("penroseStaircase"),
  title: z.string().min(1).max(80),
  objectName: z.string().min(1).max(60),
  walkerSpeed: z.number().min(MINIMUM_WALKER_SPEED).max(MAXIMUM_WALKER_SPEED),
  revealEnabled: z.boolean(),
});

export type PenroseStaircaseSpec = z.infer<typeof penroseStaircaseSpecSchema>;

export const defaultPenroseStaircaseSpec: PenroseStaircaseSpec = {
  templateId: "penroseStaircase",
  title: "The Staircase That Climbs Forever",
  objectName: "museum staircase",
  walkerSpeed: 1,
  revealEnabled: false,
};

// Convert the numeric speed into a visitor friendly pace label.
export function describeWalkerSpeed(speed: number): string {
  if (speed < 0.75) {
    return "Slow";
  }

  if (speed > 1.4) {
    return "Fast";
  }

  return "Steady";
}
