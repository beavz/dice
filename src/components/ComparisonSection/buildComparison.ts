import { colorForIndex, sortCategories } from "@/app/roll";
import {
  getOutcomeDistribution,
  expectedValue,
} from "@/lib/outcomeDistribution";
import { type RollSequence, getSequenceLabel } from "@/lib/rollSequence";
import type { ComparisonPoint } from "@/components/dataVis/ComparisonChart";

type OutcomeComparisonPoint = { label: string } & Record<
  string,
  number | string | undefined
>;

// shape a set of rolls into the series and data the comparison charts plot
export function buildComparison(rolls: Array<RollSequence>) {
  const series = rolls.map((roll, index) => {
    const distribution = getOutcomeDistribution(roll);
    return {
      id: index,
      label: getSequenceLabel(roll),
      color: colorForIndex(index),
      distribution,
      expectedValue: expectedValue(distribution),
    };
  });

  const values = new Set<number>();
  for (const { distribution } of series) {
    for (const { value } of distribution) values.add(value);
  }

  const data: Array<ComparisonPoint> = Array.from(values)
    .sort((a, b) => a - b)
    .map((value) => {
      const point: ComparisonPoint = { value };
      for (const { id, distribution } of series) {
        const matches = distribution.filter((entry) => entry.value === value);
        point[id] =
          matches.length > 0
            ? matches.reduce((sum, entry) => sum + entry.p, 0)
            : undefined;
      }
      return point;
    });

  const labels = new Set<string>();
  for (const { distribution } of series) {
    for (const { category } of distribution) labels.add(category);
  }
  const outcomeCategories = sortCategories([...labels]);

  const outcomeData: Array<OutcomeComparisonPoint> = outcomeCategories.map(
    (label) => {
      const point: OutcomeComparisonPoint = { label };
      for (const { id, distribution } of series) {
        point[id] = distribution
          .filter((entry) => entry.category === label)
          .reduce((total, entry) => total + entry.p, 0);
      }
      return point;
    },
  );

  return { data, series, outcomeCategories, outcomeData };
}
