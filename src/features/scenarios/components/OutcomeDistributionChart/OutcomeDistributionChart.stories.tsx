import preview from "#.storybook/preview";
import { getOutcomeDistribution } from "@/lib/outcomeDistribution";
import type { RollSequence } from "@/lib/rollSequence";
import { OutcomeDistributionChart } from "./OutcomeDistributionChart";

// distributions come from the real engine, so stories match what the app plots
function distributionOf(initialRoll: RollSequence["initialRoll"]) {
  return getOutcomeDistribution({ initialRoll, steps: [] });
}

const meta = preview.meta({
  title: "Features/Scenarios/OutcomeDistributionChart",
  component: OutcomeDistributionChart,
  args: {
    distribution: distributionOf({ type: "basic", args: { die: 20 } }),
  },
  argTypes: {
    distribution: { control: false, table: { category: "Data" } },
  },
});

export const SingleDie = meta.story();

export const SummedDice = meta.story({
  args: {
    distribution: distributionOf({ type: "damage", args: { dice: [6, 6] } }),
  },
});

export const LargeDicePool = meta.story({
  args: {
    distribution: distributionOf({
      type: "damage",
      args: { dice: [6, 6, 6, 6, 6, 6, 6, 6], modifier: 3 },
    }),
  },
});

// an attack splits each damage value into hit, crit, and miss categories
export const Attack = meta.story({
  args: {
    distribution: distributionOf({
      type: "attack",
      args: {
        difficulty: 16,
        modifier: 5,
        damageDice: [8],
        damageModifier: 3,
        options: { criticalSuccess: 20 },
      },
    }),
  },
});

export const Empty = meta.story({ args: { distribution: [] } });
