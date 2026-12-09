import { type RollSequence, getSequenceLabel } from "./rollSequence";
import {
  type CategorizedOutcomeDistribution,
  getOutcomeDistribution,
  expectedValue,
} from "./outcomeDistribution";

export type Scenario = {
  id: string;
  roll: RollSequence;
  label: string;
  distribution: CategorizedOutcomeDistribution;
  expectedValue: number;
};

export function createScenario(
  passedRoll?: RollSequence,
  id?: string,
): Scenario {
  const roll = passedRoll ?? createRoll();
  const distribution = getOutcomeDistribution(roll);
  return {
    id: id ?? crypto.randomUUID(),
    roll,
    distribution,
    label: getSequenceLabel(roll),
    expectedValue: expectedValue(distribution),
  };
}

function createRoll(): RollSequence {
  return {
    initialRoll: { type: "basic", args: { die: 20 } },
    steps: [],
  };
}
