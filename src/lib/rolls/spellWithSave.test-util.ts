import type { Dice } from "../dice";

export const spellWithSaveExamples = [
  {
    name: "Basic spell with save",
    roll: {
      type: "spellWithSave" as const,
      args: {
        difficulty: 15,
        modifier: 1,
        damageDice: [4] as Dice,
        options: { criticalSuccess: 20 },
      },
    },
    outcomeDistribution: [
      {
        value: 0,
        p: 0.05,
        category: "critical success",
        success: true,
        crit: true,
      },
      { value: 0, p: 0.3, category: "success", success: true },
      { value: 1, p: 0.1625, category: "failure", success: false },
      { value: 2, p: 0.1625, category: "failure", success: false },
      { value: 3, p: 0.1625, category: "failure", success: false },
      { value: 4, p: 0.1625, category: "failure", success: false },
    ],
  },
  {
    name: "Spell that deals half damage on a save",
    roll: {
      type: "spellWithSave" as const,
      args: {
        difficulty: 14,
        damageDice: [4] as Dice,
        options: { criticalSuccess: 20, saveTakesHalf: true },
      },
    },
    outcomeDistribution: [
      {
        value: 0,
        p: 0.0125,
        category: "critical success",
        success: true,
        crit: true,
      },
      { value: 0, p: 0.075, category: "success", success: true },
      {
        value: 1,
        p: 0.025,
        category: "critical success",
        success: true,
        crit: true,
      },
      { value: 1, p: 0.1625, category: "failure", success: false },
      { value: 1, p: 0.15, category: "success", success: true },
      {
        value: 2,
        p: 0.0125,
        category: "critical success",
        success: true,
        crit: true,
      },
      { value: 2, p: 0.1625, category: "failure", success: false },
      { value: 2, p: 0.075, category: "success", success: true },
      { value: 3, p: 0.1625, category: "failure", success: false },
      { value: 4, p: 0.1625, category: "failure", success: false },
    ],
  },
  {
    name: "Spell where a natural 1 on the save critically fails",
    roll: {
      type: "spellWithSave" as const,
      args: {
        difficulty: 10,
        damageDice: [4] as Dice,
        options: { criticalSuccess: 20, criticalFailure: 1 },
      },
    },
    // a natural 1 fails the save (taking full damage) and is marked critical
    outcomeDistribution: [
      {
        value: 0,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(0.05),
        category: "critical success",
        success: true,
        crit: true,
      },
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
      { value: 0, p: expect.closeTo(0.5), category: "success", success: true },
      ...[1, 2, 3, 4].flatMap((value) => [
        {
          value,
          // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
          p: expect.closeTo(0.0125),
          category: "critical failure",
          success: false,
          crit: true,
        },
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        { value, p: expect.closeTo(0.1), category: "failure", success: false },
      ]),
    ],
  },
];
