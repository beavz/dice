import preview from "#.storybook/preview";
import type { Roll } from "@/lib/roll";
import { createScenario } from "@/lib/scenario";
import { ComparisonChart } from "./ComparisonChart";

function getScenarios(rolls: Array<Roll>) {
  return rolls.map((initialRoll) => createScenario({ initialRoll, steps: [] }));
}

const meta = preview.meta({
  title: "Features/Scenarios/ComparisonChart",
  component: ComparisonChart,
  args: {
    scenarios: getScenarios([
      { type: "damage", args: { dice: [6, 6] } },
      { type: "damage", args: { dice: [12] } },
    ]),
  },
  argTypes: {
    scenarios: { control: false, table: { category: "Data" } },
  },
});

export const TwoRolls = meta.story();

export const ManyRolls = meta.story({
  args: {
    scenarios: getScenarios([
      { type: "damage", args: { dice: [6, 6] } },
      { type: "damage", args: { dice: [12] } },
      { type: "damage", args: { dice: [4, 4, 4] } },
      { type: "damage", args: { dice: [8], modifier: 2 } },
    ]),
  },
});

// rolls covering different value ranges: each line spans only its own values
export const DifferentRanges = meta.story({
  args: {
    scenarios: getScenarios([
      { type: "damage", args: { dice: [4] } },
      { type: "damage", args: { dice: [6, 6, 6] } },
    ]),
  },
});
