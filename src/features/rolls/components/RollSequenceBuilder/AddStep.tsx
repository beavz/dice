"use client";

import { MenuButton } from "@/components/core/MenuButton";
import { initializeRoll } from "@/lib/roll";
import { type Step } from "@/lib/rollSequence";
import styles from "./AddStep.module.scss";

type AddStepProps = {
  onSelect: (step: Step) => void;
};

export function AddStep({ onSelect }: AddStepProps) {
  function addStep(type: Step["type"]) {
    onSelect(initializeStep(type));
  }

  return (
    <div className={styles.customStepActions}>
      <MenuButton<Step["type"]>
        label="+ Add step"
        items={[
          { id: "modify", label: "Modify" },
          { id: "against", label: "Evaluate" },
          { id: "threshold", label: "Threshold" },
          { id: "and", label: "And" },
          { id: "conditional", label: "If..." },
        ]}
        onAction={addStep}
      />
    </div>
  );
}

function initializeStep(type: Step["type"]): Step {
  switch (type) {
    case "modify":
      return { type: "modify", modifier: 1 };
    case "against":
      return { type: "against", difficulty: 15 };
    case "threshold":
      return { type: "threshold", threshold: 10 };
    case "zero":
      return { type: "zero" };
    case "conditional":
      return {
        type: "conditional",
        if: [{ condition: "success", steps: [] }],
        else: [],
      };
    case "and":
      return {
        type: "and",
        combine: "sum",
        roll: {
          initialRoll: initializeRoll("basic"),
          steps: [],
        },
      };
  }
}
