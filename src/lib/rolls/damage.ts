import { type Dice, diceToString } from "../dice";
import { type RollStrategy, sequence } from "./strategy";

export type DamageRoll = {
  type: "damage";
  args: { dice: Dice; modifier?: number };
};

export const damageRollStrategy: RollStrategy<"damage"> = {
  initialize: () => ({
    type: "damage",
    args: { dice: [8, 8] },
  }),

  label: (roll) => diceToString(roll.args.dice, roll.args.modifier),

  // a standard pool of dice summed together
  expand: ({ initialRoll, steps }) => {
    const { dice, modifier = 0 } = initialRoll.args;
    return sequence({ type: "basic", args: { dice, combine: "sum" } }, [
      { type: "modify", modifier },
      ...steps,
    ]);
  },
};
