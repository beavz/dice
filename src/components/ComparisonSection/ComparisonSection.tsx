"use client";

import { useMemo } from "react";
import { type RollSequence } from "@/lib/rollSequence";
import { PageSection } from "@/components/core/PageSection";
import { ComparisonChart } from "@/components/dataVis/ComparisonChart";
import { CategoricalComparisonChart } from "@/components/dataVis/CategoricalComparisonChart";
import { buildComparison } from "./buildComparison";

type ComparisonSectionProps = {
  rolls: Array<RollSequence>;
};

export function ComparisonSection({ rolls }: ComparisonSectionProps) {
  const { data, series, outcomeCategories, outcomeData } = useMemo(
    () => buildComparison(rolls),
    [rolls],
  );

  if (data.length === 0) return null;

  return (
    <PageSection heading="Compare rolls">
      <ComparisonChart data={data} series={series} />

      {outcomeCategories.length > 1 && (
        <CategoricalComparisonChart series={series} data={outcomeData} />
      )}
    </PageSection>
  );
}
