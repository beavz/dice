"use client";

import { Fragment } from "react";
import { Button } from "@/components/core/Button";
import {
  SelectField,
  type SelectFieldOption,
} from "@/components/core/SelectField";
import {
  type AndStep,
  type ModifyStep,
  type AgainstStep,
  type ThresholdStep,
  type Condition,
  type ConditionalStep,
  type Step,
  type RollSequence,
  type ZeroStep,
} from "@/lib/rollSequence";
import { NumberField } from "@/components/core/NumberField";
import { AddStep } from "./AddStep";
import { CombineField } from "./CombineField";
import { Node } from "./Node";
import { RollFields } from "./RollFields";
import styles from "./RollSequenceBuilder.module.scss";

type AndStepProps = {
  step: AndStep;
  onChange: (step: AndStep) => void;
  onRemove?: () => void;
};

function AndStep({ step, onChange, onRemove }: AndStepProps) {
  return (
    <>
      <div className={styles.andBranch}>
        <Roll
          label="Also roll..."
          rollSequence={step.roll}
          onChange={(block) => onChange({ ...step, ...block })}
          onRemove={onRemove}
        />
      </div>
      <Node label="Combine using...">
        <CombineField
          label={null}
          value={step.combine}
          onChange={(combine) => onChange({ ...step, combine })}
        />
      </Node>
    </>
  );
}

const conditionOptions: Array<SelectFieldOption<Condition>> = [
  { value: "success", label: "Success" },
  { value: "failure", label: "Failure" },
  { value: "criticalSuccess", label: "Critical success" },
  { value: "criticalFailure", label: "Critical failure" },
];

type ConditionalStepProps = {
  step: ConditionalStep;
  onChange: (step: ConditionalStep) => void;
  onRemove?: () => void;
};

type Branch = ConditionalStep["if"][number];

function ConditionalStep({ step, onChange }: ConditionalStepProps) {
  function updateBranch(index: number, updated: Branch) {
    onChange({
      ...step,
      if: step.if.map((path, i) => (i === index ? updated : path)),
    });
  }

  function removeBranch(index: number) {
    onChange({ ...step, if: step.if.filter((_, i) => i !== index) });
  }

  function addBranch() {
    const used = new Set(step.if.map((path) => path.condition));
    const condition =
      conditionOptions.find(({ value }) => !used.has(value))?.value ??
      "success";
    onChange({ ...step, if: [...step.if, { condition, steps: [] }] });
  }

  return (
    <>
      {step.if.map((path, i) => (
        <Fragment key={i}>
          <Node
            label={i ? "Else if..." : "If..."}
            onRemove={() => removeBranch(i)}
          >
            <SelectField
              value={path.condition}
              onChange={(condition) => updateBranch(i, { ...path, condition })}
              options={conditionOptions}
            />
          </Node>
          <div className={styles.conditionalBranch}>
            <StepList
              steps={path.steps}
              onChange={(steps) => updateBranch(i, { ...path, steps })}
            />
          </div>
        </Fragment>
      ))}
      <div className={styles.addBranch}>
        <Button variant="outline" onPress={addBranch}>
          + Add condition
        </Button>
      </div>
      <Node label="Else...">...</Node>
      <div className={styles.conditionalBranch}>
        <StepList
          steps={step.else}
          onChange={(steps) => onChange({ ...step, else: steps })}
        />
      </div>
    </>
  );
}

type ModifyStepProps = {
  step: ModifyStep;
  onChange: (step: ModifyStep) => void;
  onRemove?: () => void;
};

function ModifyStep({ step, onChange, onRemove }: ModifyStepProps) {
  return (
    <Node label="Modify" onRemove={onRemove}>
      <NumberField
        ariaLabel="Modifier"
        value={step.modifier}
        minValue={-20}
        maxValue={20}
        onChange={(modifier) => onChange({ ...step, modifier })}
      />
    </Node>
  );
}

type AgainstStepProps = {
  step: AgainstStep;
  onChange: (step: AgainstStep) => void;
  onRemove?: () => void;
};

function AgainstStep({ step, onChange, onRemove }: AgainstStepProps) {
  return (
    <Node label="Set difficulty (DC)" onRemove={onRemove}>
      <NumberField
        ariaLabel="Difficulty (DC)"
        value={step.difficulty}
        minValue={0}
        maxValue={30}
        onChange={(difficulty) => onChange({ ...step, difficulty })}
      />
    </Node>
  );
}

type ThresholdStepProps = {
  step: ThresholdStep;
  onChange: (step: ThresholdStep) => void;
  onRemove?: () => void;
};

function ThresholdStep({ step, onChange, onRemove }: ThresholdStepProps) {
  return (
    <Node label="Set threshold" onRemove={onRemove}>
      <NumberField
        ariaLabel="Threshold"
        value={step.threshold}
        minValue={0}
        maxValue={100}
        onChange={(threshold) => onChange({ ...step, threshold })}
      />
    </Node>
  );
}

type ZeroStepProps = {
  step: ZeroStep;
  onChange: (step: ZeroStep) => void;
  onRemove?: () => void;
};

function ZeroStep({ onRemove }: ZeroStepProps) {
  return (
    <Node label="Zero out value" onRemove={onRemove}>
      ...
    </Node>
  );
}

type StepListProps = {
  steps: Array<Step>;
  onChange: (steps: Array<Step>) => void;
};

function StepList({ steps, onChange }: StepListProps) {
  function addStep(step: Step) {
    onChange([...steps, step]);
  }

  function removeStep(index: number) {
    onChange(steps.filter((_, i) => i !== index));
  }

  function updateStep(index: number, updated: Step) {
    onChange(steps.map((step, i) => (i === index ? updated : step)));
  }

  return (
    <>
      {steps.map((step, index) => (
        <StepNode
          key={index}
          step={step}
          onChange={(updated) => updateStep(index, updated)}
          onRemove={() => removeStep(index)}
        />
      ))}

      <AddStep onSelect={addStep} />
    </>
  );
}

type StepNodeProps = {
  step: Step;
  onChange: (step: Step) => void;
  onRemove: () => void;
};

function StepNode({ step, ...rest }: StepNodeProps) {
  return step.type === "and" ? (
    <AndStep step={step} {...rest} />
  ) : step.type === "modify" ? (
    <ModifyStep step={step} {...rest} />
  ) : step.type === "against" ? (
    <AgainstStep step={step} {...rest} />
  ) : step.type === "threshold" ? (
    <ThresholdStep step={step} {...rest} />
  ) : step.type === "zero" ? (
    <ZeroStep step={step} {...rest} />
  ) : (
    <ConditionalStep step={step} {...rest} />
  );
}

type RollProps = {
  rollSequence: RollSequence;
  label: string;
  onRemove?: () => void;
  onChange: (rollSequence: RollSequence) => void;
};

function Roll({ rollSequence, label, onRemove, onChange }: RollProps) {
  return (
    <>
      <Node label={label} onRemove={onRemove}>
        <RollFields
          roll={rollSequence.initialRoll}
          onChange={(initialRoll) => onChange({ ...rollSequence, initialRoll })}
        />
      </Node>

      <StepList
        steps={rollSequence.steps}
        onChange={(steps) => onChange({ ...rollSequence, steps })}
      />
    </>
  );
}

export type RollSequenceBuilderProps = {
  rollSequence: RollSequence;
  onChange: (roll: RollSequence) => void;
};

export function RollSequenceBuilder({
  rollSequence,
  onChange,
}: RollSequenceBuilderProps) {
  return (
    <div className={styles.stepFlow}>
      <Roll label="Roll" onChange={onChange} rollSequence={rollSequence} />
    </div>
  );
}
