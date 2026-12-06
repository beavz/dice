const d20 = Array.from({ length: 20 }, (_, i) => i + 1);

export const checkExamples = [
  {
    name: "Basic check",
    roll: {
      type: "check" as const,
      args: { difficulty: 15, modifier: 2, options: { criticalSuccess: 20 } },
    },
    // succeeds on a natural 13 or higher, critically on a natural 20
    outcomeDistribution: d20.map((r) =>
      r === 20
        ? {
            value: 22,
            p: 0.05,
            category: "critical success",
            success: true,
            crit: true,
          }
        : r >= 13
          ? { value: r + 2, p: 0.05, category: "success", success: true }
          : { value: r + 2, p: 0.05, category: "failure", success: false },
    ),
  },
  {
    name: "Check without a critical success",
    roll: {
      type: "check" as const,
      args: { difficulty: 15, modifier: 0 },
    },
    // a natural 20 is only an ordinary success
    outcomeDistribution: d20.map((r) =>
      r >= 15
        ? { value: r, p: 0.05, category: "success", success: true }
        : { value: r, p: 0.05, category: "failure", success: false },
    ),
  },
  {
    name: "Check where a natural 1 critically fails",
    roll: {
      type: "check" as const,
      args: {
        difficulty: 10,
        modifier: 0,
        options: { criticalSuccess: 20, criticalFailure: 1 },
      },
    },
    outcomeDistribution: d20.map((r) =>
      r === 1
        ? {
            value: 1,
            p: 0.05,
            category: "critical failure",
            success: false,
            crit: true,
          }
        : r === 20
          ? {
              value: 20,
              p: 0.05,
              category: "critical success",
              success: true,
              crit: true,
            }
          : r >= 10
            ? { value: r, p: 0.05, category: "success", success: true }
            : { value: r, p: 0.05, category: "failure", success: false },
    ),
  },
  {
    name: "Check with advantage",
    roll: {
      type: "check" as const,
      args: {
        difficulty: 15,
        modifier: 0,
        options: { criticalSuccess: 20, has: "advantage" as const },
      },
    },
    // the higher of two d20s is r with probability (2r - 1) / 400
    outcomeDistribution: d20.map((r) =>
      r === 20
        ? {
            value: 20,
            // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
            p: expect.closeTo(39 / 400),
            category: "critical success",
            success: true,
            crit: true,
          }
        : r >= 15
          ? {
              value: r,
              // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
              p: expect.closeTo((2 * r - 1) / 400),
              category: "success",
              success: true,
            }
          : {
              value: r,
              // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
              p: expect.closeTo((2 * r - 1) / 400),
              category: "failure",
              success: false,
            },
    ),
  },
  {
    name: "Check with disadvantage",
    roll: {
      type: "check" as const,
      args: {
        difficulty: 15,
        modifier: 0,
        options: { criticalSuccess: 20, has: "disadvantage" as const },
      },
    },
    // the lower of two d20s is r with probability (41 - 2r) / 400
    outcomeDistribution: d20.map((r) =>
      r === 20
        ? {
            value: 20,
            // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
            p: expect.closeTo(1 / 400),
            category: "critical success",
            success: true,
            crit: true,
          }
        : r >= 15
          ? {
              value: r,
              // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
              p: expect.closeTo((41 - 2 * r) / 400),
              category: "success",
              success: true,
            }
          : {
              value: r,
              // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
              p: expect.closeTo((41 - 2 * r) / 400),
              category: "failure",
              success: false,
            },
    ),
  },
];
