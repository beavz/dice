"use client";

import { Button } from "@/components/core/Button";
import { PageSection } from "@/components/core/PageSection";
import { ComparisonChart } from "@/components/dataVis/ComparisonChart";
import { CategoricalComparisonChart } from "@/components/dataVis/CategoricalComparisonChart";
import { RollSection } from "@/components/features/rolls/RollSection";
import { type RollSequence } from "@/lib/rollSequence";
import { useScenarios } from "@/components/features/scenarios/useScenarios";
import styles from "./page.module.scss";

export default function Home() {
  const { scenarios, add, update, remove, duplicate } = useScenarios();

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Dice Probability</h1>
      <p className={styles.subtitle}>
        Compare the odds of different dice rolls side by side.
      </p>

      {scenarios.map(({ id, ...scenario }, i) => (
        <RollSection
          index={i}
          key={id}
          {...scenario}
          onChange={(roll: RollSequence) => update(id, roll)}
          onDuplicate={() => duplicate(id)}
          onRemove={() => remove(id)}
          canRemove={scenarios.length > 1}
        />
      ))}

      <Button onPress={add}>Add roll</Button>

      {scenarios.length > 1 && (
        <PageSection heading="Compare rolls">
          <ComparisonChart scenarios={scenarios} />
          <CategoricalComparisonChart scenarios={scenarios} />
        </PageSection>
      )}
    </main>
  );
}
