import type { Dice } from "../dice";

export const damageExamples = [
  {
    name: "Single damage die",
    roll: {
      type: "damage" as const,
      args: { dice: [6] as Dice },
    },
    outcomeDistribution: [1, 2, 3, 4, 5, 6].map((value) => ({
      value,
      p: 1 / 6,
      category: "roll",
    })),
  },
  {
    name: "Damage dice summed together",
    roll: {
      type: "damage" as const,
      args: { dice: [4, 4] as Dice },
    },
    // 2d4 forms a triangle peaking at 5
    outcomeDistribution: [
      { value: 2, p: 1 / 16, category: "roll" },
      { value: 3, p: 2 / 16, category: "roll" },
      { value: 4, p: 3 / 16, category: "roll" },
      { value: 5, p: 4 / 16, category: "roll" },
      { value: 6, p: 3 / 16, category: "roll" },
      { value: 7, p: 2 / 16, category: "roll" },
      { value: 8, p: 1 / 16, category: "roll" },
    ],
  },
  {
    name: "Damage with a modifier",
    roll: {
      type: "damage" as const,
      args: { dice: [6] as Dice, modifier: 3 },
    },
    outcomeDistribution: [4, 5, 6, 7, 8, 9].map((value) => ({
      value,
      p: 1 / 6,
      category: "roll",
    })),
  },
  {
    name: "Mixed damage dice with a negative modifier",
    roll: {
      type: "damage" as const,
      args: { dice: [4, 6] as Dice, modifier: -1 },
    },
    // 1d4 + 1d6 sums to 2..10 (24 combinations), shifted down by 1
    outcomeDistribution: [1, 2, 3, 4, 4, 4, 3, 2, 1].map((ways, i) => ({
      value: i + 1,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
      p: expect.closeTo(ways / 24),
      category: "roll",
    })),
  },
];
