import { withModifier } from "../dice";
import type { Step } from "../rollSequence";
import type { CritOptions } from "./basic";
import { advantageTags, critTags, withTags } from "./labels";
import { type RollStrategy, sequence } from "./strategy";

export type CheckRoll = {
  type: "check";
  args: {
    difficulty: number;
    modifier?: number;
    options?: CheckOptions;
  };
};

export type Advantage = "advantage" | "disadvantage";

export type CheckOptions = CritOptions & {
  has?: Advantage;
};

// a natural 20 is a critical success by default
export const DEFAULT_CHECK_CRITS: CritOptions = { criticalSuccess: 20 };

// label tags shared by rolls built on a check
export function checkTags(options: CheckOptions): Array<string> {
  return [
    ...advantageTags(options.has),
    ...critTags(options, DEFAULT_CHECK_CRITS),
  ];
}

export const checkRollStrategy: RollStrategy<"check"> = {
  initialize: () => ({
    type: "check",
    args: { difficulty: 15, options: { ...DEFAULT_CHECK_CRITS } },
  }),

  label: (roll) => {
    const { difficulty, modifier, options = {} } = roll.args;
    return withTags(
      withModifier(`DC ${difficulty} check`, modifier),
      checkTags(options),
    );
  },

  expand: ({ initialRoll, steps }) => {
    const {
      difficulty,
      modifier = 0,
      options: { has, ...critOptions } = {},
    } = initialRoll.args;
    const d20Roll = sequence({
      type: "basic",
      args: { die: 20, options: critOptions },
    });

    // roll a second d20 and keep the higher or lower one
    const advantageSteps: Array<Step> = has
      ? [
          {
            type: "and",
            combine: has === "advantage" ? "max" : "min",
            roll: d20Roll,
          },
        ]
      : [];

    return sequence(d20Roll.initialRoll, [
      ...advantageSteps,
      { type: "modify", modifier },
      { type: "against", difficulty },
      ...steps,
    ]);
  },
};
