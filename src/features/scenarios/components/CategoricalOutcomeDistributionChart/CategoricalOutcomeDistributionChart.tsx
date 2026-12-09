"use client";

import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Rectangle,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { BarShapeProps, TooltipContentProps } from "recharts";
import { type CategorizedOutcomeDistribution } from "@/lib/outcomeDistribution";
import { colorForIndex, sortCategories } from "../../utils";
import { Card } from "@/components/core/Card";
import styles from "./CategoricalOutcomeDistributionChart.module.scss";

// color each bar by its position in the data
function ColoredBar(props: BarShapeProps) {
  return <Rectangle {...props} fill={colorForIndex(props.index)} />;
}

function OutcomeTooltip({ active, payload }: TooltipContentProps) {
  if (!active || !payload.length) return null;

  const [entry] = payload;
  if (typeof entry.value !== "number") return null;

  return (
    <div className={styles.tooltip}>
      <div className={styles.tooltipRow}>
        <span className={styles.tooltipValue}>
          {(entry.value * 100).toFixed(2)}%
        </span>
        <span className={styles.tooltipLabel}>
          {(entry.payload as { label: string }).label}
        </span>
      </div>
    </div>
  );
}

type CategoricalOutcomeDistributionChartProps = {
  distribution: CategorizedOutcomeDistribution;
};

export function CategoricalOutcomeDistributionChart({
  distribution,
}: CategoricalOutcomeDistributionChartProps) {
  const data = useMemo(() => {
    const categories = sortCategories([
      ...new Set(distribution.map((d) => d.category)),
    ]);
    return categories.map((label) => ({
      label,
      p: distribution
        .filter((d) => d.category === label)
        .reduce((total, d) => total + d.p, 0),
    }));
  }, [distribution]);

  if (data.length <= 1) return null;

  return (
    <Card title="Outcome likelihood" className={styles.spacing}>
      <ResponsiveContainer
        width="100%"
        height={Math.max(120, data.length * 44)}
      >
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 0, right: 16, bottom: 0, left: 0 }}
        >
          <CartesianGrid
            horizontal={false}
            stroke="var(--gridline)"
            strokeWidth={1}
          />
          <XAxis
            type="number"
            domain={[0, 1]}
            tickFormatter={(value: number) => `${Math.round(value * 100)}%`}
            tickLine={false}
            axisLine={false}
            tick={{ fill: "var(--text-muted)", fontSize: 12 }}
          />
          <YAxis
            type="category"
            dataKey="label"
            tickLine={false}
            axisLine={false}
            width={110}
            tick={{ fill: "var(--text-secondary)", fontSize: 12 }}
          />
          <Tooltip
            content={OutcomeTooltip}
            cursor={{ fill: "var(--text-primary)", opacity: 0.06 }}
          />
          <Bar
            dataKey="p"
            radius={[0, 4, 4, 0]}
            maxBarSize={20}
            shape={ColoredBar}
          />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}
