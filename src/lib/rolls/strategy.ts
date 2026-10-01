import type { Roll, RollType, RollOfType } from "../roll";
import type { RollSequence, Step } from "../rollSequence";

export type RollStrategy<T extends RollType> = {
  initialize: () => RollOfType<T>;
  label: (roll: RollOfType<T>) => string;
  // rewrite the roll as a sequence that starts with a simpler roll
  expand: (sequence: RollSequence<T>) => RollSequence;
};

export function sequence(
  initialRoll: Roll,
  steps: Array<Step> = [],
): RollSequence {
  return { initialRoll, steps };
}
