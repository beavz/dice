import { type Outcome } from "./outcome";

export type Combiner = keyof typeof COMBINERS;

export function combineOutcomes(
  c: Combiner,
  outcomes: Array<Outcome>,
): Outcome {
  const combine = COMBINERS[c].fn;
  return isIncremental(combine) ? outcomes.reduce(combine) : combine(outcomes);
}

function isIncremental(
  fn: ((a: Outcome, b: Outcome) => Outcome) | ((o: Array<Outcome>) => Outcome),
): fn is (a: Outcome, b: Outcome) => Outcome {
  return fn.length === 2;
}

export function supportsIncrementalOptimization(c: Combiner) {
  return isIncremental(COMBINERS[c].fn);
}

export function listCombiners(): Array<{
  value: Combiner;
  label: string;
  description: string;
}> {
  return Object.entries(COMBINERS).map(([value, { label, description }]) => ({
    value: value as Combiner,
    label,
    description,
  }));
}

export function combinerLabel(c: Combiner) {
  return COMBINERS[c].label;
}

const COMBINERS = {
  sum: {
    label: "Sum",
    description: "Sum the values of the outcomes",
    fn: (a: Outcome, b: Outcome): Outcome => ({ value: a.value + b.value }),
  },

  max: {
    label: "Max",
    description: "Use the outcome with the highest value",
    fn: (a: Outcome, b: Outcome): Outcome => (a.value > b.value ? a : b),
  },

  min: {
    label: "Min",
    description: "Use the outcome with the lowest value",
    fn: (a: Outcome, b: Outcome): Outcome => (a.value < b.value ? a : b),
  },

  hopeAndFear: {
    label: "Hope vs. Fear",
    description: "Sum the values and take the other info from the higher one",
    fn: (a: Outcome, b: Outcome): Outcome => {
      const value = a.value + b.value;
      return a.value === b.value
        ? { value, crit: true, success: true }
        : { value, with: a.value > b.value ? a.with : b.with };
    },
  },

  addValue: {
    label: "Add value",
    description:
      "Add the values and keep the status of the first roll/sequence",
    fn: (a: Outcome, b: Outcome): Outcome => ({
      ...a,
      value: a.value + b.value,
    }),
  },

  setValue: {
    label: "Damage",
    description:
      "Keep the status of the first roll/sequence and the value of the other",
    fn: (a: Outcome, b: Outcome): Outcome => ({ ...a, value: b.value }),
  },

  setHalf: {
    label: "Half damage",
    description:
      "Keep the status of the first roll/sequence and set the value to half the value of the other",
    fn: (a: Outcome, b: Outcome): Outcome => ({
      ...a,
      value: Math.floor(b.value / 2),
    }),
  },

  subtractValue: {
    label: "Subtract value",
    description:
      "Subtract the value of the other from the first roll/sequence and keep the status of the first",
    fn: (a: Outcome, b: Outcome): Outcome => ({
      ...a,
      value: a.value - b.value,
    }),
  },

  tossLowest: {
    label: "Sum, toss the lowest value",
    description: "Sum the values of the outcomes, leaving out the lowest one",
    fn: (os: Array<Outcome>): Outcome => {
      const values = os.map((o) => o.value);
      return {
        value: values.reduce((a, b) => a + b) - Math.min(...values),
      };
    },
  },

  averageValue: {
    label: "Average",
    description: "Get the average value",
    fn: (os: Array<Outcome>): Outcome => {
      const values = os.map((o) => o.value);
      return {
        value: values.reduce((a, b) => a + b) / values.length,
      };
    },
  },
} as const satisfies Record<
  string,
  {
    label: string;
    description: string;
    fn:
      ((os: Array<Outcome>) => Outcome) | ((a: Outcome, b: Outcome) => Outcome);
  }
>;
