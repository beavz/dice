"use client";

import {
  SelectField,
  type SelectFieldOption,
} from "@/components/core/SelectField";
import { CheckboxButton, CheckboxField } from "react-aria-components";
import {
  type Roll,
  type RollType,
  type DieOptions,
  type CritOptions,
  type BasicRoll,
  type AttackRoll,
  type CheckRoll,
  type DaggerheartCheckRoll,
  type DamageRoll,
  type SpellWithSaveRoll,
  initializeRoll,
} from "@/lib/roll";
import { DiceField, countsFromDice, getDice } from "../DiceField";
import { NumberField } from "@/components/core/NumberField";
import { RadioGroupField } from "@/components/core/RadioGroupField";
import { CombineField } from "./CombineField";
import { Node } from "./Node";
import styles from "./Roll.module.scss";

type CritOptionsFieldsProps<T extends CritOptions> = {
  value: T;
  onChange: (value: T) => void;
};

function CritOptionsFields<T extends CritOptions>({
  value,
  onChange,
}: CritOptionsFieldsProps<T>) {
  return (
    <>
      <div className={styles.critOptionsRow}>
        <CheckboxField
          isSelected={value.criticalSuccess !== undefined}
          onChange={(isSelected) =>
            onChange({
              ...value,
              criticalSuccess: isSelected ? 20 : undefined,
            })
          }
        >
          <CheckboxButton className={styles.checkbox}>
            <div className={styles.checkboxBox} aria-hidden="true" />
            Critical success on
          </CheckboxButton>
        </CheckboxField>
        <NumberField
          ariaLabel="Critical success value"
          value={value.criticalSuccess ?? 20}
          isDisabled={value.criticalSuccess === undefined}
          minValue={1}
          maxValue={100}
          onChange={(criticalSuccess) =>
            onChange({ ...value, criticalSuccess })
          }
        />
      </div>

      <div className={styles.critOptionsRow}>
        <CheckboxField
          isSelected={value.criticalFailure !== undefined}
          onChange={(isSelected) =>
            onChange({
              ...value,
              criticalFailure: isSelected ? 1 : undefined,
            })
          }
        >
          <CheckboxButton className={styles.checkbox}>
            <div className={styles.checkboxBox} aria-hidden="true" />
            Critical failure on
          </CheckboxButton>
        </CheckboxField>
        <NumberField
          ariaLabel="Critical failure value"
          value={value.criticalFailure ?? 1}
          isDisabled={value.criticalFailure === undefined}
          minValue={1}
          maxValue={100}
          onChange={(criticalFailure) =>
            onChange({ ...value, criticalFailure })
          }
        />
      </div>
    </>
  );
}

type RollOptionsFieldsProps<T extends DieOptions> = {
  value: T;
  onChange: (value: T) => void;
};

function RollOptionsFields<T extends DieOptions>({
  value,
  onChange,
}: RollOptionsFieldsProps<T>) {
  return (
    <>
      <RadioGroupField
        label="Tag as"
        value={value.with ?? "none"}
        options={[
          { value: "hope", label: "Hope" },
          { value: "fear", label: "Fear" },
          { value: "none", label: "None" },
        ]}
        onChange={(next) =>
          onChange({
            ...value,
            with: next === "hope" || next === "fear" ? next : undefined,
          })
        }
      />

      <CritOptionsFields value={value} onChange={onChange} />
    </>
  );
}

type DifficultyFieldsProps = {
  label?: string;
  modifierLabel?: string;
  difficulty: number;
  modifier: number;
  has?: "advantage" | "disadvantage";
  onDifficultyChange: (difficulty: number) => void;
  onModifierChange: (modifier: number) => void;
  onHasChange: (has: "advantage" | "disadvantage" | undefined) => void;
};

function DifficultyFields({
  label = "Difficulty (DC)",
  modifierLabel = "Modifier",
  difficulty,
  modifier,
  has,
  onDifficultyChange,
  onModifierChange,
  onHasChange,
}: DifficultyFieldsProps) {
  return (
    <>
      <NumberField
        label={label}
        value={difficulty}
        minValue={0}
        maxValue={30}
        onChange={onDifficultyChange}
      />

      <NumberField
        label={modifierLabel}
        value={modifier}
        minValue={-20}
        maxValue={20}
        onChange={onModifierChange}
      />

      <RadioGroupField
        label="Has"
        value={has ?? "neither"}
        options={[
          { value: "advantage", label: "Advantage" },
          { value: "disadvantage", label: "Disadvantage" },
          { value: "neither", label: "Neither" },
        ]}
        onChange={(value) =>
          onHasChange(value === "neither" ? undefined : value)
        }
      />
    </>
  );
}

type BasicRollFieldsProps = {
  roll: BasicRoll;
  onChange: (roll: BasicRoll) => void;
};

function BasicRollFields({ roll, onChange }: BasicRollFieldsProps) {
  const dice = roll.args.dice ?? [roll.args.die];

  return (
    <>
      <DiceField
        label="Type a roll"
        counts={countsFromDice(dice)}
        allowModifier={false}
        onChange={(counts) => {
          const dice = getDice(counts);
          const args: BasicRoll["args"] =
            dice.length === 1
              ? { die: dice[0], options: roll.args.options }
              : {
                  dice,
                  options: roll.args.options,
                  combine: roll.args.combine ?? "sum",
                };
          onChange({ type: "basic", args });
        }}
      />

      {roll.args.dice && dice.length > 1 && (
        <CombineField
          value={roll.args.combine}
          onChange={(combine) =>
            onChange({ ...roll, args: { ...roll.args, combine } } as BasicRoll)
          }
        />
      )}

      <RollOptionsFields
        value={roll.args.options ?? {}}
        onChange={(options) =>
          onChange({ ...roll, args: { ...roll.args, options } })
        }
      />
    </>
  );
}

type CheckRollFieldsProps = {
  roll: CheckRoll;
  onChange: (roll: CheckRoll) => void;
};

function CheckRollFields({ roll, onChange }: CheckRollFieldsProps) {
  const { difficulty, modifier = 0, options = {} } = roll.args;

  function updateArgs(partial: Partial<CheckRoll["args"]>) {
    onChange({ ...roll, args: { ...roll.args, ...partial } });
  }

  return (
    <div className={styles.checkFields}>
      <DifficultyFields
        difficulty={difficulty}
        modifier={modifier}
        has={options.has}
        onDifficultyChange={(difficulty) => updateArgs({ difficulty })}
        onModifierChange={(modifier) => updateArgs({ modifier })}
        onHasChange={(has) => updateArgs({ options: { ...options, has } })}
      />

      <CritOptionsFields
        value={options}
        onChange={(options) => updateArgs({ options })}
      />
    </div>
  );
}

type DaggerheartCheckRollFieldsProps = {
  roll: DaggerheartCheckRoll;
  onChange: (roll: DaggerheartCheckRoll) => void;
};

function DaggerheartCheckRollFields({
  roll,
  onChange,
}: DaggerheartCheckRollFieldsProps) {
  const { difficulty, modifier = 0, options = {} } = roll.args;

  function updateArgs(partial: Partial<DaggerheartCheckRoll["args"]>) {
    onChange({ ...roll, args: { ...roll.args, ...partial } });
  }

  return (
    <div className={styles.checkFields}>
      <DifficultyFields
        difficulty={difficulty}
        modifier={modifier}
        has={options.has}
        onDifficultyChange={(difficulty) => updateArgs({ difficulty })}
        onModifierChange={(modifier) => updateArgs({ modifier })}
        onHasChange={(has) => updateArgs({ options: { has } })}
      />
    </div>
  );
}

type AttackRollFieldsProps = {
  roll: AttackRoll;
  onChange: (roll: AttackRoll) => void;
};

function AttackRollFields({ roll, onChange }: AttackRollFieldsProps) {
  const {
    difficulty,
    modifier = 0,
    damageDice,
    damageModifier = 0,
    options = {},
  } = roll.args;

  function updateArgs(partial: Partial<AttackRoll["args"]>) {
    onChange({ ...roll, args: { ...roll.args, ...partial } });
  }

  return (
    <div className={styles.checkFields}>
      <DifficultyFields
        label="Armor Class (AC)"
        difficulty={difficulty}
        modifier={modifier}
        has={options.has}
        onDifficultyChange={(difficulty) => updateArgs({ difficulty })}
        onModifierChange={(modifier) => updateArgs({ modifier })}
        onHasChange={(has) => updateArgs({ options: { ...options, has } })}
      />

      <DiceField
        label="Damage"
        placeholder="e.g. 2d6 + 3"
        counts={countsFromDice(damageDice)}
        modifier={damageModifier}
        onChange={(damageCounts, damageModifier) =>
          updateArgs({ damageDice: getDice(damageCounts), damageModifier })
        }
      />

      <CritOptionsFields
        value={options}
        onChange={(options) => updateArgs({ options })}
      />
    </div>
  );
}

type SpellRollFieldsProps = {
  roll: SpellWithSaveRoll;
  onChange: (roll: SpellWithSaveRoll) => void;
};

function SpellRollFields({ roll, onChange }: SpellRollFieldsProps) {
  const {
    difficulty,
    modifier = 0,
    damageDice,
    damageModifier = 0,
    options = {},
  } = roll.args;

  function updateArgs(partial: Partial<SpellWithSaveRoll["args"]>) {
    onChange({ ...roll, args: { ...roll.args, ...partial } });
  }

  return (
    <div className={styles.checkFields}>
      <DifficultyFields
        label="Spell DC"
        modifierLabel="Target's save modifier"
        difficulty={difficulty}
        modifier={modifier}
        has={options.has}
        onDifficultyChange={(difficulty) => updateArgs({ difficulty })}
        onModifierChange={(modifier) => updateArgs({ modifier })}
        onHasChange={(has) => updateArgs({ options: { ...options, has } })}
      />

      <DiceField
        label="Damage"
        placeholder="e.g. 8d6"
        counts={countsFromDice(damageDice)}
        modifier={damageModifier}
        onChange={(damageCounts, damageModifier) =>
          updateArgs({ damageDice: getDice(damageCounts), damageModifier })
        }
      />

      <CheckboxField
        isSelected={options.saveTakesHalf ?? false}
        onChange={(saveTakesHalf) =>
          updateArgs({ options: { ...options, saveTakesHalf } })
        }
      >
        <CheckboxButton className={styles.checkbox}>
          <div className={styles.checkboxBox} aria-hidden="true" />
          Successful save takes half damage
        </CheckboxButton>
      </CheckboxField>

      <CritOptionsFields
        value={options}
        onChange={(options) => updateArgs({ options })}
      />
    </div>
  );
}

type DamageRollFieldsProps = {
  roll: DamageRoll;
  onChange: (roll: DamageRoll) => void;
};

function DamageRollFields({ roll, onChange }: DamageRollFieldsProps) {
  return (
    <DiceField
      label="Damage"
      counts={countsFromDice(roll.args.dice)}
      modifier={roll.args.modifier ?? 0}
      onChange={(counts, modifier) =>
        onChange({ ...roll, args: { dice: getDice(counts), modifier } })
      }
    />
  );
}

type RollProps = {
  roll: Roll;
  onChange: (roll: Roll) => void;
  onRemove?: () => void;
  label?: string;
};

function TypeFields({ roll, onChange }: RollProps) {
  switch (roll.type) {
    case "basic":
      return <BasicRollFields roll={roll} onChange={onChange} />;
    case "check":
      return <CheckRollFields roll={roll} onChange={onChange} />;
    case "daggerheartCheck":
      return <DaggerheartCheckRollFields roll={roll} onChange={onChange} />;
    case "attack":
      return <AttackRollFields roll={roll} onChange={onChange} />;
    case "spellWithSave":
      return <SpellRollFields roll={roll} onChange={onChange} />;
    case "damage":
      return <DamageRollFields roll={roll} onChange={onChange} />;
  }
}

const ROLL_TYPE_OPTIONS: Array<SelectFieldOption<Roll["type"]>> = [
  { value: "basic", label: "Basic" },
  { value: "check", label: "Check" },
  { value: "daggerheartCheck", label: "Daggerheart-style check" },
  { value: "attack", label: "Attack with damage" },
  { value: "spellWithSave", label: "Spell cast with a save" },
  { value: "damage", label: "Damage roll" },
];

export function Roll({ roll, onChange, label, onRemove }: RollProps) {
  return (
    <Node label={label ?? "Roll"} onRemove={onRemove}>
      <SelectField
        label="Roll type"
        value={roll.type}
        onChange={(type: RollType) => onChange(withRollType(roll, type))}
        options={ROLL_TYPE_OPTIONS}
      />
      <TypeFields roll={roll} onChange={onChange} />
    </Node>
  );
}

function withRollType(roll: Roll, type: RollType): Roll {
  return roll.type === type ? roll : initializeRoll(type);
}
