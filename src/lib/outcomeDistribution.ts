import {
  Outcome,
  category,
  isFailure,
  isSuccess,
  isCriticalSuccess,
  isCriticalFailure,
} from "./outcome";
import {
  type Combiner,
  combineOutcomes,
  useIncrementalOptimization,
} from "./combineOutcomes";
import { type DieOptions, expandRoll } from "./roll";
import type { Die, Dice } from "./dice";
import type {
  Condition,
  ConditionalStep,
  Step,
  RollSequence,
} from "./rollSequence";

type OutcomeDistribution = Array<Outcome & { p: number }>;
export type CategorizedOutcomeDistribution = Array<
  Outcome & { p: number; category: string }
>;

export function getOutcomeDistribution(
  sequence: RollSequence,
): CategorizedOutcomeDistribution {
  return DistributionBuilder.fromSequence(sequence).result();
}

export function expectedValue(distribution: OutcomeDistribution): number {
  return distribution.reduce((sum, o) => sum + o.value * o.p, 0);
}

class DistributionBuilder {
  private data: OutcomeDistribution;

  protected constructor(data: OutcomeDistribution) {
    this.data = data;
  }

  result(): CategorizedOutcomeDistribution {
    return this.data.map((o) => ({ ...o, category: category(o) }));
  }

  protected static rollDie({
    die,
    options = {},
  }: {
    die: Die;
    options?: DieOptions;
  }) {
    const values = Array.from({ length: die }, (_, i) => i + 1);

    return new DistributionBuilder(
      values.map((value) => {
        const criticalSuccess =
          options.criticalSuccess && value >= options.criticalSuccess;
        const criticalFailure =
          options.criticalFailure && value <= options.criticalFailure;
        return {
          value,
          p: 1 / die,
          with: options.with,
          crit: criticalSuccess || criticalFailure || undefined,
          success: criticalSuccess ? true : criticalFailure ? false : undefined,
        };
      }),
    );
  }

  protected static rollDice({
    dice: [first, ...rest],
    combine,
  }: {
    dice: Dice;
    combine: Combiner;
  }): DistributionBuilder {
    if (!first) return new DistributionBuilder([]);

    return this.rollDie({ die: first }).and(
      combine,
      rest.map((die) => this.rollDie({ die })),
    );
  }

  // build the outcome distribution for sequence of rolls
  static fromSequence(sequence: RollSequence): DistributionBuilder {
    const { initialRoll, steps } = expandRoll(sequence);

    const builder = initialRoll.args.die
      ? this.rollDie(initialRoll.args)
      : this.rollDice(initialRoll.args);

    return builder.applySteps(steps);
  }

  private applySteps(steps: Step[]) {
    return steps.reduce(
      (builder: DistributionBuilder, step: Step): DistributionBuilder => {
        switch (step.type) {
          case "and":
            return builder.and(step.combine, [
              DistributionBuilder.fromSequence(step.roll),
            ]);
          case "modify":
            return builder.modify(step.modifier);
          case "against":
            return builder.against(step.difficulty);
          case "conditional":
            return builder.conditional(step.if, step.else);
          case "threshold":
            return builder.threshold(step.threshold);
          case "zero":
            return builder.zero();
        }
      },
      this,
    );
  }

  private and(
    combine: Combiner,
    others: Array<DistributionBuilder>,
  ): DistributionBuilder {
    if (others.length === 0) return this;

    // eslint-disable-next-line react-hooks/rules-of-hooks -- not a React hook, just named "use..."
    if (useIncrementalOptimization(combine) && others.length > 1) {
      for (const other of others) {
        this.and(combine, [other]);
      }
      return this;
    } else {
      return this.updateData((data) =>
        [data, ...others.map((b) => b.data)]
          // get the cartesian product of all outcomes
          .reduce((ds, d) => ds.map((os) => d.map((o) => [...os, o])).flat(), [
            [],
          ] as Array<OutcomeDistribution>)
          // get the single resulting outcome in each case
          .map((os) => ({
            ...combineOutcomes(combine, os),
            p: os.reduce((a, b) => a * b.p, 1),
          })),
      ).condense();
    }
  }

  // send each outcome down the first path whose condition it matches
  private conditional(
    ifs: ConditionalStep["if"],
    otherwise: Array<Step>,
  ): DistributionBuilder {
    if (ifs.length === 0) return this.applySteps(otherwise);

    const [{ condition, steps }, ...rest] = ifs;
    const branch = this.copy()
      .updateData((d) => d.filter(conditionFn(condition)))
      .applySteps(steps);

    return this.updateData((d) => d.filter((o) => !conditionFn(condition)(o)))
      .conditional(rest, otherwise)
      .merge(branch);
  }

  private copy() {
    return new DistributionBuilder([...this.data]);
  }

  private merge(builder: DistributionBuilder) {
    return this.updateData((data) => [...data, ...builder.data]).condense();
  }

  private map(fn: (o: Outcome & { p: number }) => Outcome & { p: number }) {
    return this.updateData((d) => d.map(fn));
  }

  private modify(modifier: number = 0) {
    return this.map((o) => ({ ...o, value: o.value + modifier }));
  }

  private zero() {
    return this.map((o) => ({ ...o, value: 0 }));
  }

  private threshold(threshold: number) {
    return this.map((o) => ({
      ...o,
      value: o.value >= threshold ? o.value : 0,
    }));
  }

  private against(difficulty: number) {
    return this.map((o) => ({
      ...o,
      success: o.success ?? o.value >= difficulty,
    })).condense();
  }

  private condense(): DistributionBuilder {
    // this merges equivalent outcomes
    const compare = (a: Outcome, b: Outcome) =>
      a.value != b.value
        ? a.value - b.value
        : category(a) === category(b)
          ? 0
          : category(a) < category(b)
            ? -1
            : 1;

    this.data = this.data.sort(compare).reduce((a, next) => {
      const last = a.pop();
      if (!last) return [next];
      if (compare(last, next) === 0) {
        a.push({ ...last, p: last.p + next.p });
      } else {
        a.push(last, next);
      }
      return a;
    }, [] as OutcomeDistribution);

    return this;
  }

  private updateData(
    update: (o: OutcomeDistribution) => OutcomeDistribution,
  ): DistributionBuilder {
    this.data = update(this.data);
    return this;
  }
}

function conditionFn(condition: Condition | "else"): (o: Outcome) => boolean {
  return {
    success: isSuccess,
    failure: isFailure,
    criticalSuccess: isCriticalSuccess,
    criticalFailure: isCriticalFailure,
    else: () => true,
  }[condition];
}
