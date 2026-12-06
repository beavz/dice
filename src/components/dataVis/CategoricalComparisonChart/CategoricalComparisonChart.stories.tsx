import preview from "#.storybook/preview";
import { buildComparison } from "@/components/ComparisonSection";
import type { RollSequence } from "@/lib/rollSequence";
import { CategoricalComparisonChart } from "./CategoricalComparisonChart";

// build data the same way the app's comparison section does
function comparisonOf(initialRolls: Array<RollSequence["initialRoll"]>) {
  const { outcomeData, series } = buildComparison(
    initialRolls.map((initialRoll) => ({ initialRoll, steps: [] })),
  );
  return { data: outcomeData, series };
}

const meta = preview.meta({
  title: "DataVis/CategoricalComparisonChart",
  component: CategoricalComparisonChart,
  args: comparisonOf([
    {
      type: "check",
      args: { difficulty: 15, modifier: 3, options: { criticalSuccess: 20 } },
    },
    {
      type: "check",
      args: {
        difficulty: 15,
        modifier: 3,
        options: { criticalSuccess: 20, has: "advantage" },
      },
    },
  ]),
  argTypes: {
    data: { control: false, table: { category: "Data" } },
    series: { control: false, table: { category: "Data" } },
  },
});

export const NormalVsAdvantage = meta.story();

export const ThreeChecks = meta.story({
  args: comparisonOf([
    { type: "check", args: { difficulty: 10, modifier: 0 } },
    { type: "check", args: { difficulty: 15, modifier: 0 } },
    { type: "check", args: { difficulty: 20, modifier: 0 } },
  ]),
});
