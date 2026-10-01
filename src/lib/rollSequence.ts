import type { Combiner } from "./combineOutcomes";
import { type RollOfType, type RollType, getRollLabel } from "./roll";

export type AndStep = {
  type: "and";
  combine: Combiner;
  roll: RollSequence;
};
export type ModifyStep = { type: "modify"; modifier: number };
export type AgainstStep = { type: "against"; difficulty: number };
export type ThresholdStep = { type: "threshold"; threshold: number };
export type ZeroStep = { type: "zero" };
export type Condition =
  "success" | "failure" | "criticalSuccess" | "criticalFailure";

export type ConditionalStep = {
  type: "conditional";
  if: Array<{ condition: Condition; steps: Array<Step> }>;
  else: Array<Step>;
};

export type Step =
  | AndStep
  | ModifyStep
  | AgainstStep
  | ThresholdStep
  | ConditionalStep
  | ZeroStep;

export type RollSequence<T extends RollType = RollType> = {
  initialRoll: RollOfType<T>;
  steps: Array<Step>;
  name?: string;
};

export function getSequenceLabel({
  name,
  steps,
  initialRoll,
}: RollSequence): string {
  if (name) return name.trim();
  if (steps.length === 0) return getRollLabel(initialRoll);
  return "Custom roll sequence";
}
