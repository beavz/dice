import type { Dice } from "../dice";

export const attackExamples = [
  {
    name: "Basic attack",
    roll: {
      type: "attack" as const,
      args: {
        difficulty: 15,
        modifier: 2,
        damageDice: [4] as Dice,
        options: { criticalSuccess: 20 },
      },
    },
    // hits on a natural 13-19 (1d4 damage), crits on a natural 20 (2d4 damage)
    outcomeDistribution: [
      {
        value: 0,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(12 / 20),
        category: "failure",
        success: false,
      },
      {
        value: 1,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(7 / 80),
        category: "success",
        success: true,
      },
      {
        value: 2,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(1 / 320),
        category: "critical success",
        success: true,
        crit: true,
      },
      {
        value: 2,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(7 / 80),
        category: "success",
        success: true,
      },
      {
        value: 3,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(2 / 320),
        category: "critical success",
        success: true,
        crit: true,
      },
      {
        value: 3,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(7 / 80),
        category: "success",
        success: true,
      },
      {
        value: 4,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(3 / 320),
        category: "critical success",
        success: true,
        crit: true,
      },
      {
        value: 4,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(7 / 80),
        category: "success",
        success: true,
      },
      {
        value: 5,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(4 / 320),
        category: "critical success",
        success: true,
        crit: true,
      },
      {
        value: 6,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(3 / 320),
        category: "critical success",
        success: true,
        crit: true,
      },
      {
        value: 7,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(2 / 320),
        category: "critical success",
        success: true,
        crit: true,
      },
      {
        value: 8,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(1 / 320),
        category: "critical success",
        success: true,
        crit: true,
      },
    ],
  },
  {
    name: "Attack with an expanded critical range",
    roll: {
      type: "attack" as const,
      args: {
        difficulty: 15,
        modifier: 2,
        damageDice: [4] as Dice,
        options: { criticalSuccess: 19 },
      },
    },
    // hits on a natural 13-18 (1d4 damage), crits on a natural 19-20 (2d4 damage)
    outcomeDistribution: [
      {
        value: 0,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(12 / 20),
        category: "failure",
        success: false,
      },
      {
        value: 1,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(6 / 80),
        category: "success",
        success: true,
      },
      {
        value: 2,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(1 / 160),
        category: "critical success",
        success: true,
        crit: true,
      },
      {
        value: 2,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(6 / 80),
        category: "success",
        success: true,
      },
      {
        value: 3,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(2 / 160),
        category: "critical success",
        success: true,
        crit: true,
      },
      {
        value: 3,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(6 / 80),
        category: "success",
        success: true,
      },
      {
        value: 4,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(3 / 160),
        category: "critical success",
        success: true,
        crit: true,
      },
      {
        value: 4,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(6 / 80),
        category: "success",
        success: true,
      },
      {
        value: 5,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(4 / 160),
        category: "critical success",
        success: true,
        crit: true,
      },
      {
        value: 6,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(3 / 160),
        category: "critical success",
        success: true,
        crit: true,
      },
      {
        value: 7,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(2 / 160),
        category: "critical success",
        success: true,
        crit: true,
      },
      {
        value: 8,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(1 / 160),
        category: "critical success",
        success: true,
        crit: true,
      },
    ],
  },
  {
    name: "Attack with a damage modifier where a natural 1 critically fails",
    roll: {
      type: "attack" as const,
      args: {
        difficulty: 10,
        modifier: 0,
        damageDice: [4] as Dice,
        damageModifier: 2,
        options: { criticalSuccess: 20, criticalFailure: 1 },
      },
    },
    // the damage modifier is only added once on a crit (2d4 + 2)
    outcomeDistribution: [
      {
        value: 0,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(1 / 20),
        category: "critical failure",
        success: false,
        crit: true,
      },
      {
        value: 0,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(8 / 20),
        category: "failure",
        success: false,
      },
      {
        value: 3,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(1 / 8),
        category: "success",
        success: true,
      },
      {
        value: 4,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(1 / 320),
        category: "critical success",
        success: true,
        crit: true,
      },
      {
        value: 4,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(1 / 8),
        category: "success",
        success: true,
      },
      {
        value: 5,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(2 / 320),
        category: "critical success",
        success: true,
        crit: true,
      },
      {
        value: 5,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(1 / 8),
        category: "success",
        success: true,
      },
      {
        value: 6,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(3 / 320),
        category: "critical success",
        success: true,
        crit: true,
      },
      {
        value: 6,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(1 / 8),
        category: "success",
        success: true,
      },
      {
        value: 7,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(4 / 320),
        category: "critical success",
        success: true,
        crit: true,
      },
      {
        value: 8,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(3 / 320),
        category: "critical success",
        success: true,
        crit: true,
      },
      {
        value: 9,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(2 / 320),
        category: "critical success",
        success: true,
        crit: true,
      },
      {
        value: 10,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(1 / 320),
        category: "critical success",
        success: true,
        crit: true,
      },
    ],
  },
  {
    name: "Attack with advantage",
    roll: {
      type: "attack" as const,
      args: {
        difficulty: 15,
        modifier: 0,
        damageDice: [4] as Dice,
        options: { criticalSuccess: 20, has: "advantage" as const },
      },
    },
    // the higher of two d20s is 20 with probability 39 / 400, and 15-19 with
    // probability 165 / 400, leaving 196 / 400 to miss
    outcomeDistribution: [
      {
        value: 0,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(196 / 400),
        category: "failure",
        success: false,
      },
      {
        value: 1,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(165 / 1600),
        category: "success",
        success: true,
      },
      {
        value: 2,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(39 / 6400),
        category: "critical success",
        success: true,
        crit: true,
      },
      {
        value: 2,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(165 / 1600),
        category: "success",
        success: true,
      },
      {
        value: 3,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo((2 * 39) / 6400),
        category: "critical success",
        success: true,
        crit: true,
      },
      {
        value: 3,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(165 / 1600),
        category: "success",
        success: true,
      },
      {
        value: 4,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo((3 * 39) / 6400),
        category: "critical success",
        success: true,
        crit: true,
      },
      {
        value: 4,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(165 / 1600),
        category: "success",
        success: true,
      },
      {
        value: 5,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo((4 * 39) / 6400),
        category: "critical success",
        success: true,
        crit: true,
      },
      {
        value: 6,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo((3 * 39) / 6400),
        category: "critical success",
        success: true,
        crit: true,
      },
      {
        value: 7,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo((2 * 39) / 6400),
        category: "critical success",
        success: true,
        crit: true,
      },
      {
        value: 8,
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
        p: expect.closeTo(39 / 6400),
        category: "critical success",
        success: true,
        crit: true,
      },
    ],
  },
];
