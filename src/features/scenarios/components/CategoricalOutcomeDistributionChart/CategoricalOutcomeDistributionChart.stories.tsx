import preview from "#.storybook/preview";
import { getOutcomeDistribution } from "@/lib/outcomeDistribution";
import type { RollSequence } from "@/lib/rollSequence";
import { CategoricalOutcomeDistributionChart } from "./CategoricalOutcomeDistributionChart";

// distributions come from the real engine, so stories match what the app plots
function distributionOf(initialRoll: RollSequence["initialRoll"]) {
  return getOutcomeDistribution({ initialRoll, steps: [] });
}

// the chart renders nothing for a roll with only one outcome category,
// so every story uses a roll with successes and failures
const meta = preview.meta({
  title: "Features/Scenarios/CategoricalOutcomeDistributionChart",
  component: CategoricalOutcomeDistributionChart,
  args: {
    distribution: distributionOf({
      type: "check",
      args: { difficulty: 15, modifier: 3, options: { criticalSuccess: 20 } },
    }),
  },
  argTypes: {
    distribution: { control: false, table: { category: "Data" } },
  },
});

export const Check = meta.story();

export const CheckWithAdvantage = meta.story({
  args: {
    distribution: distributionOf({
      type: "check",
      args: {
        difficulty: 15,
        modifier: 3,
        options: { criticalSuccess: 20, has: "advantage" },
      },
    }),
  },
});

// hope and fear tags add more categories
export const DaggerheartCheck = meta.story({
  args: {
    distribution: distributionOf({
      type: "daggerheartCheck",
      args: { difficulty: 12, modifier: 2 },
    }),
  },
});
