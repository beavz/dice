import preview from "#.storybook/preview";
import type { Roll } from "@/lib/roll";
import { createScenario } from "@/lib/scenario";
import { CategoricalComparisonChart } from "./CategoricalComparisonChart";

function getScenarios(rolls: Array<Roll>) {
  return rolls.map((initialRoll) => createScenario({ initialRoll, steps: [] }));
}

const meta = preview.meta({
  title: "Features/Scenarios/CategoricalComparisonChart",
  component: CategoricalComparisonChart,
  args: {
    scenarios: getScenarios([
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
  },
  argTypes: {
    scenarios: { control: false, table: { category: "Data" } },
  },
});

export const NormalVsAdvantage = meta.story();

export const ThreeChecks = meta.story({
  args: {
    scenarios: getScenarios([
      { type: "check", args: { difficulty: 10, modifier: 0 } },
      { type: "check", args: { difficulty: 15, modifier: 0 } },
      { type: "check", args: { difficulty: 20, modifier: 0 } },
    ]),
  },
});
