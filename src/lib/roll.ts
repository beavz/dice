import {
  type AttackRoll,
  type BasicRoll,
  type CheckRoll,
  type CritOptions,
  type DaggerheartCheckRoll,
  type DamageRoll,
  type DieOptions,
  type SpellWithSaveRoll,
  attackRollStrategy,
  basicRollStrategy,
  checkRollStrategy,
  daggerheartCheckRollStrategy,
  damageRollStrategy,
  spellWithSaveRollStrategy,
} from "./rolls";
import type { RollSequence, Step } from "./rollSequence";
import type { RollStrategy } from "./rolls/strategy";

export type Roll =
  | BasicRoll
  | DamageRoll
  | CheckRoll
  | DaggerheartCheckRoll
  | AttackRoll
  | SpellWithSaveRoll;

export type {
  AttackRoll,
  BasicRoll,
  CheckRoll,
  CritOptions,
  DaggerheartCheckRoll,
  DamageRoll,
  DieOptions,
  SpellWithSaveRoll,
};

export type RollType = Roll["type"];

export type RollOfType<T extends RollType> = Extract<Roll, { type: T }>;

const ROLLS: { [T in RollType]: RollStrategy<T> } = {
  basic: basicRollStrategy,
  damage: damageRollStrategy,
  check: checkRollStrategy,
  daggerheartCheck: daggerheartCheckRollStrategy,
  attack: attackRollStrategy,
  spellWithSave: spellWithSaveRollStrategy,
};

export function initializeRoll(type: RollType): Roll {
  return ROLLS[type].initialize();
}

export function getRollLabel<T extends RollType>(roll: RollOfType<T>): string {
  return ROLLS[roll.type].label(roll);
}

export function expandRoll<T extends RollType>(
  original: RollSequence<T>,
): RollSequence<"basic"> {
  const sequence = ROLLS[original.initialRoll.type].expand(original);

  return sequenceHasType(sequence, "basic" as const)
    ? sequence
    : expandRoll(sequence);
}

function sequenceHasType<T extends RollType>(
  sequence: RollSequence,
  type: T,
): sequence is { initialRoll: RollOfType<T>; steps: Array<Step> } {
  return sequence.initialRoll.type === type;
}
