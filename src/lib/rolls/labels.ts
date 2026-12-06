import type { CritOptions } from "./basic";
import type { Advantage } from "./check";

// append tags to a label in parentheses, e.g. "DC 15 check (advantage)"
export function withTags(base: string, tags: Array<string>): string {
  return tags.length > 0 ? `${base} (${tags.join(", ")})` : base;
}

export function advantageTags(has?: Advantage): Array<string> {
  return has ? [has] : [];
}

// label tags for crit options, leaving out any that match the roll's defaults
export function critTags(
  { criticalSuccess, criticalFailure }: CritOptions,
  defaults: CritOptions = {},
): Array<string> {
  const tags: Array<string> = [];
  if (
    criticalSuccess !== undefined &&
    criticalSuccess !== defaults.criticalSuccess
  ) {
    tags.push(`crit success on ${criticalSuccess}`);
  }
  if (
    criticalFailure !== undefined &&
    criticalFailure !== defaults.criticalFailure
  ) {
    tags.push(`crit failure on ${criticalFailure}`);
  }
  return tags;
}
