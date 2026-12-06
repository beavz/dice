import type { HopeOrFear } from "../outcome";
import type { DaggerheartCheckRoll } from "./daggerheartCheck";

const d6 = [1, 2, 3, 4, 5, 6];
const d12 = [...d6, 7, 8, 9, 10, 11, 12];

// enumerates every combination of hope die, fear die and (with advantage or
// disadvantage) d6 to get the expected distribution
function expectedDistribution({
  difficulty,
  modifier = 0,
  options = {},
}: DaggerheartCheckRoll["args"]) {
  const bonuses = options.has ? d6 : [0];
  const sign = options.has === "disadvantage" ? -1 : 1;
  const total = d12.length * d12.length * bonuses.length;

  const outcomes = new Map<
    string,
    { value: number; count: number; category: string; with?: HopeOrFear }
  >();
  for (const hope of d12) {
    for (const fear of d12) {
      for (const bonus of bonuses) {
        const value = hope + fear + sign * bonus + modifier;
        // matching dice are a critical success, regardless of the total
        const category =
          hope === fear
            ? "critical success"
            : `${value >= difficulty ? "success" : "failure"} with ${hope > fear ? "hope" : "fear"}`;
        const key = `${value}|${category}`;
        const existing = outcomes.get(key);
        if (existing) {
          existing.count += 1;
        } else {
          outcomes.set(key, {
            value,
            count: 1,
            category,
            with: hope === fear ? undefined : hope > fear ? "hope" : "fear",
          });
        }
      }
    }
  }

  return [...outcomes.values()]
    .sort((a, b) =>
      a.value !== b.value
        ? a.value - b.value
        : a.category < b.category
          ? -1
          : 1,
    )
    .map(({ value, count, category, with: withDie }) =>
      withDie
        ? {
            value,
            // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
            p: expect.closeTo(count / total),
            category,
            success: category.startsWith("success"),
            with: withDie,
          }
        : {
            value,
            // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment -- jest matchers are typed as any
            p: expect.closeTo(count / total),
            category,
            success: true,
            crit: true,
          },
    );
}

const basicArgs = { difficulty: 13 };
const modifierArgs = { difficulty: 15, modifier: 2 };
const advantageArgs = {
  difficulty: 15,
  options: { has: "advantage" as const },
};
const disadvantageArgs = {
  difficulty: 10,
  modifier: 1,
  options: { has: "disadvantage" as const },
};

export const daggerheartCheckExamples = [
  {
    name: "Basic Daggerheart check",
    roll: { type: "daggerheartCheck" as const, args: basicArgs },
    outcomeDistribution: expectedDistribution(basicArgs),
  },
  {
    name: "Daggerheart check with a modifier",
    roll: { type: "daggerheartCheck" as const, args: modifierArgs },
    outcomeDistribution: expectedDistribution(modifierArgs),
  },
  {
    name: "Daggerheart check with advantage",
    roll: { type: "daggerheartCheck" as const, args: advantageArgs },
    outcomeDistribution: expectedDistribution(advantageArgs),
  },
  {
    name: "Daggerheart check with disadvantage",
    roll: { type: "daggerheartCheck" as const, args: disadvantageArgs },
    outcomeDistribution: expectedDistribution(disadvantageArgs),
  },
];
