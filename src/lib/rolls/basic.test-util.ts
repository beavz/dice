import type { Die } from "../dice";

export const basicExamples = [
  {
    name: "Single die",
    roll: {
      type: "basic" as const,
      args: { die: 4 as Die },
    },
    outcomeDistribution: [
      { value: 1, p: 0.25, category: "roll" },
      { value: 2, p: 0.25, category: "roll" },
      { value: 3, p: 0.25, category: "roll" },
      { value: 4, p: 0.25, category: "roll" },
    ],
  },
];
