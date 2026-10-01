import { type Die, type Dice, diceToString } from "../dice";
import { type Combiner, combinerLabel } from "../combineOutcomes";
import type { HopeOrFear } from "../outcome";
import { critTags, withTags } from "./labels";
import { type RollStrategy, sequence } from "./strategy";

export type CritOptions = {
  criticalSuccess?: number;
  criticalFailure?: number;
};

export type DieOptions = CritOptions & {
  with?: HopeOrFear;
};

export type BasicRoll = {
  type: "basic";
  args:
    | { die: Die; dice?: never; options?: DieOptions; combine?: never }
    | {
        dice: Dice;
        die?: never;
        options?: DieOptions;
        combine: Combiner;
      };
};

export const basicRollStrategy: RollStrategy<"basic"> = {
  initialize: () => ({ type: "basic", args: { die: 20 } }),

  label: (roll) => {
    const dice = roll.args.die !== undefined ? [roll.args.die] : roll.args.dice;
    const base = diceToString(dice);

    const combine = roll.args.die !== undefined ? "sum" : roll.args.combine;
    const rollPart =
      dice.length > 1 && combine !== "sum"
        ? `${base} (${combinerLabel(combine).toLowerCase()})`
        : base;

    const options = roll.args.options ?? {};
    return withTags(rollPart, [
      ...critTags(options),
      ...(options.with ? [`with ${options.with}`] : []),
    ]);
  },

  // basic rolls are already fully expanded
  expand: ({ initialRoll, steps }) => sequence(initialRoll, steps),
};
