import { withModifier } from "../dice";
import type { Step } from "../rollSequence";
import type { Advantage } from "./check";
import { advantageTags, withTags } from "./labels";
import { type RollStrategy, sequence } from "./strategy";

export type DaggerheartCheckRoll = {
  type: "daggerheartCheck";
  args: {
    difficulty: number;
    modifier?: number;
    options?: { has?: Advantage };
  };
};

export const daggerheartCheckRollStrategy: RollStrategy<"daggerheartCheck"> = {
  initialize: () => ({
    type: "daggerheartCheck",
    args: { difficulty: 15 },
  }),

  label: (roll) => {
    const { difficulty, modifier, options = {} } = roll.args;
    return withTags(
      withModifier(`DC ${difficulty} Daggerheart check`, modifier),
      advantageTags(options.has),
    );
  },

  // a Daggerheart-style check roll with hope and fear
  expand: ({ initialRoll, steps }) => {
    const { difficulty, modifier = 0, options = {} } = initialRoll.args;

    // add or subtract a d6
    const advantageSteps: Array<Step> = options.has
      ? [
          {
            type: "and",
            combine: options.has === "advantage" ? "addValue" : "subtractValue",
            roll: sequence({ type: "basic", args: { die: 6 } }),
          },
        ]
      : [];

    return sequence(
      { type: "basic", args: { die: 12, options: { with: "hope" } } },
      [
        {
          type: "and",
          combine: "hopeAndFear",
          roll: sequence({
            type: "basic",
            args: { die: 12, options: { with: "fear" } },
          }),
        },
        ...advantageSteps,
        { type: "modify", modifier },
        { type: "against", difficulty },
        ...steps,
      ],
    );
  },
};
