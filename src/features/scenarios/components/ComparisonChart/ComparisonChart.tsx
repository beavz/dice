"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { type CategorizedOutcomeDistribution } from "@/lib/outcomeDistribution";
import { useMemo } from "react";
import type { TooltipContentProps } from "recharts";
import { Card } from "@/components/core/Card";
import styles from "./ComparisonChart.module.scss";
import { colorForIndex } from "../../utils";

function ComparisonTooltip({ active, payload, label }: TooltipContentProps) {
  if (!active || !payload.length) return null;

  return (
    <div className={styles.tooltip}>
      <div className={styles.tooltipLabel}>Sum of {label}</div>
      {payload
        .filter((entry) => entry.value !== undefined)
        .map((entry) => (
          <div key={entry.dataKey as string} className={styles.tooltipRow}>
            <span
              className={styles.tooltipSwatch}
              style={{ background: entry.color }}
              aria-hidden="true"
            />
            <span className={styles.tooltipValue}>
              {((entry.value as number) * 100).toFixed(2)}%
            </span>
            <span className={styles.tooltipLabel}>{entry.name}</span>
          </div>
        ))}
    </div>
  );
}

type ComparisonChartProps = {
  scenarios: Array<{
    id: string;
    label: string;
    distribution: CategorizedOutcomeDistribution;
    expectedValue: number;
  }>;
};

export function ComparisonChart({ scenarios }: ComparisonChartProps) {
  const data = useMemo(() => {
    const values = Array.from(
      new Set(
        scenarios.flatMap(({ distribution }) =>
          distribution.map((o) => o.value),
        ),
      ),
    ).sort((a, b) => a - b);

    return values.map((value) => ({
      value,
      ...Object.fromEntries(
        scenarios.map(({ id, distribution }) => {
          const outcomes = distribution.filter((o) => o.value === value);
          return [
            id,
            outcomes.length
              ? outcomes.reduce((total, o) => total + o.p, 0)
              : undefined,
          ];
        }),
      ),
    }));
  }, [scenarios]);

  return (
    <Card>
      <ResponsiveContainer width="100%" height={320}>
        <LineChart
          data={data}
          margin={{ top: 24, right: 8, bottom: 0, left: 0 }}
        >
          <CartesianGrid
            vertical={false}
            stroke="var(--gridline)"
            strokeWidth={1}
          />
          <XAxis
            dataKey="value"
            type="number"
            domain={[0, "dataMax"]}
            allowDecimals={false}
            tickLine={false}
            axisLine={{ stroke: "var(--baseline)" }}
            tick={{ fill: "var(--text-muted)", fontSize: 12 }}
          />
          <YAxis
            tickFormatter={(value: number) => `${Math.round(value * 100)}%`}
            tickLine={false}
            axisLine={false}
            tick={{ fill: "var(--text-muted)", fontSize: 12 }}
            width={40}
          />
          <Tooltip content={ComparisonTooltip} />
          <Legend
            iconType="plainline"
            wrapperStyle={{ fontSize: 12, color: "var(--text-secondary)" }}
          />
          {scenarios.map(({ id, expectedValue }, i) => (
            <ReferenceLine
              key={`${id}-avg`}
              x={expectedValue}
              stroke={colorForIndex(i)}
              strokeDasharray="4 4"
            />
          ))}
          {scenarios.map(({ id, label }, i) => (
            <Line
              key={id}
              dataKey={id}
              name={label}
              stroke={colorForIndex(i)}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
              connectNulls={false}
              isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
}
