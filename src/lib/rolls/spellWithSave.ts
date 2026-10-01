import { type Dice, diceToString, withModifier } from "../dice";
import { type CheckOptions, DEFAULT_CHECK_CRITS, checkTags } from "./check";
import { withTags } from "./labels";
import { type RollStrategy, sequence } from "./strategy";

// a DND spell with an opposing save roll and subsequent damage
export type SpellWithSaveRoll = {
  type: "spellWithSave";
  args: {
    difficulty: number;
    modifier?: number;
    damageDice: Dice;
    damageModifier?: number;
    options?: CheckOptions & { saveTakesHalf?: boolean };
  };
};

export const spellWithSaveRollStrategy: RollStrategy<"spellWithSave"> = {
  initialize: () => ({
    type: "spellWithSave",
    args: {
      difficulty: 14,
      damageDice: [12, 12],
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
    const save = withModifier(`DC ${difficulty} save`, modifier);
    const damage = diceToString(damageDice, damageModifier);
    return withTags(
      damage
        ? `${save} → ${damage} damage${options.saveTakesHalf ? " (half on save)" : ""}`
        : save,
      checkTags(options),
    );
  },

  expand: ({ initialRoll, steps }) => {
    const {
      difficulty,
      modifier,
      damageDice,
      damageModifier = 0,
      options: { saveTakesHalf, ...checkOptions } = {},
    } = initialRoll.args;

    const damageRoll = sequence({
      type: "damage",
      args: { dice: damageDice, modifier: damageModifier },
    });

    return sequence(
      { type: "check", args: { difficulty, modifier, options: checkOptions } },
      [
        {
          type: "conditional",
          if: [
            {
              condition: "success",
              steps: [
                saveTakesHalf
                  ? { type: "and", combine: "setHalf", roll: damageRoll }
                  : { type: "zero" },
              ],
            },
            {
              condition: "failure",
              steps: [{ type: "and", combine: "setValue", roll: damageRoll }],
            },
          ],
          else: [],
        },
        ...steps,
      ],
    );
  },
};
