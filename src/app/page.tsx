"use client";

import { useState } from "react";
import { Button } from "@/components/core/Button";
import { ComparisonSection } from "@/components/ComparisonSection";
import { RollSection } from "@/components/RollSection";
import { type RollSequence } from "@/lib/rollSequence";
import styles from "./page.module.scss";

export function createRoll(): RollSequence {
  return {
    initialRoll: { type: "basic", args: { die: 20 } },
    steps: [],
  };
}

// pairs each roll with a stable id to use as its React key
type RollEntry = { id: number; roll: RollSequence };

let nextRollId = 0;
function createEntry(roll: RollSequence = createRoll()): RollEntry {
  return { id: nextRollId++, roll };
}

export default function Home() {
  const [entries, setEntries] = useState(() => [createEntry()]);
  const rolls = entries.map((entry) => entry.roll);

  function updateRoll(index: number, updated: RollSequence) {
    setEntries((current) =>
      current.map((entry, i) =>
        i === index ? { ...entry, roll: updated } : entry,
      ),
    );
  }

  function addRoll() {
    setEntries((current) => [...current, createEntry()]);
  }

  function duplicateRoll(index: number) {
    setEntries((current) => [
      ...current.slice(0, index + 1),
      createEntry(current[index].roll),
      ...current.slice(index + 1),
    ]);
  }

  function removeRoll(index: number) {
    setEntries((current) => current.filter((_, i) => i !== index));
  }

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Dice Probability</h1>
      <p className={styles.subtitle}>
        Compare the odds of different dice rolls side by side.
      </p>

      {entries.map(({ id, roll }, index) => (
        <RollSection
          key={id}
          index={index}
          roll={roll}
          onChange={(updated) => updateRoll(index, updated)}
          onDuplicate={() => duplicateRoll(index)}
          onRemove={() => removeRoll(index)}
          canRemove={rolls.length > 1}
        />
      ))}

      <Button onPress={addRoll}>Add roll</Button>

      {rolls.length > 1 && <ComparisonSection rolls={rolls} />}
    </main>
  );
}
