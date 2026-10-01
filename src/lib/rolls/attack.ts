import { type Dice, diceToString, withModifier } from "../dice";
import { type CheckOptions, DEFAULT_CHECK_CRITS, checkTags } from "./check";
import { withTags } from "./labels";
import { type RollStrategy, sequence } from "./strategy";

export type AttackRoll = {
  type: "attack";
  args: {
    difficulty: number;
    modifier?: number;
    damageDice: Dice;
    damageModifier?: number;
    options?: CheckOptions;
  };
};

export const attackRollStrategy: RollStrategy<"attack"> = {
  initialize: () => ({
    type: "attack",
    args: {
      difficulty: 16,
      damageDice: [6],
      options: { ...DEFAULT_CHECK_CRITS },
    },
  }),

  label: (roll) => {
    const {
      difficulty,
      modifier,
      damageDice,
      damageModifier,
      options = {},
    } = roll.args;
    const attack = withModifier(`AC ${difficulty} attack`, modifier);
    const damage = diceToString(damageDice, damageModifier);
    return withTags(
      damage ? `${attack} → ${damage} damage` : attack,
      checkTags(options),
    );
  },

  // a DND attack roll and then subsequent damage, doubling the dice on a crit
  expand: ({ initialRoll, steps }) => {
    const {
      difficulty,
      modifier,
      damageDice,
      damageModifier = 0,
      options = {},
    } = initialRoll.args;

    const damageRoll = (dice: Dice) =>
      sequence({ type: "damage", args: { dice, modifier: damageModifier } });

    return sequence(
      { type: "check", args: { difficulty, modifier, options } },
      [
        {
          type: "conditional",
          if: [
            {
              condition: "criticalSuccess",
              steps: [
                {
                  type: "and",
                  combine: "setValue",
                  roll: damageRoll([...damageDice, ...damageDice]),
                },
              ],
            },
            {
              condition: "success",
              steps: [
                {
                  type: "and",
                  combine: "setValue",
                  roll: damageRoll(damageDice),
                },
              ],
            },
            { condition: "failure", steps: [{ type: "zero" }] },
          ],
          else: [],
        },
        ...steps,
      ],
    );
  },
};
