import preview from "#.storybook/preview";
import { buildComparison } from "@/components/ComparisonSection";
import type { RollSequence } from "@/lib/rollSequence";
import { ComparisonChart } from "./ComparisonChart";

// build data the same way the app's comparison section does
function comparisonOf(initialRolls: Array<RollSequence["initialRoll"]>) {
  const { data, series } = buildComparison(
    initialRolls.map((initialRoll) => ({ initialRoll, steps: [] })),
  );
  return { data, series };
}

const meta = preview.meta({
  title: "DataVis/ComparisonChart",
  component: ComparisonChart,
  args: comparisonOf([
    { type: "damage", args: { dice: [6, 6] } },
    { type: "damage", args: { dice: [12] } },
  ]),
  argTypes: {
    data: { control: false, table: { category: "Data" } },
    series: { control: false, table: { category: "Data" } },
  },
});

export const TwoRolls = meta.story();

export const ManyRolls = meta.story({
  args: comparisonOf([
    { type: "damage", args: { dice: [6, 6] } },
    { type: "damage", args: { dice: [12] } },
    { type: "damage", args: { dice: [4, 4, 4] } },
    { type: "damage", args: { dice: [8], modifier: 2 } },
  ]),
});

// rolls covering different value ranges: each line spans only its own values
export const DifferentRanges = meta.story({
  args: comparisonOf([
    { type: "damage", args: { dice: [4] } },
    { type: "damage", args: { dice: [6, 6, 6] } },
  ]),
});
