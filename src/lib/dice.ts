export const DICE = [4, 6, 8, 10, 12, 20, 100] as const;
export type Die = (typeof DICE)[number];
export type Dice = Array<Die>;

// append a signed modifier to a label, e.g. "1d8 + 2" or "DC 15 check - 1"
export function withModifier(base: string, modifier?: number): string {
  if (!modifier) return base;

  const sign = modifier > 0 ? "+" : "-";
  return `${base} ${sign} ${Math.abs(modifier)}`;
}

export function diceToString(dice: Dice, modifier?: number): string {
  const expression = DICE.reduce((terms, die) => {
    const count = dice.filter((d) => d === die).length;
    return count > 0 ? [...terms, `${count}d${die}`] : terms;
  }, [] as Array<string>).join(" + ");

  return withModifier(expression, modifier);
}
