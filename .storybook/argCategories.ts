import type { InputType } from "storybook/internal/types";

// Props are categorized in each story's argTypes: Storybook's server-side
// docgen skips preview argTypes enhancers, so a story-level category is the
// only thing that reaches the docs and controls tables.
const RULES: Array<[RegExp, string]> = [
  [/^on[A-Z]/, "Event handlers"],
  [/^aria(-|[A-Z])/, "ARIA"],
  [/^is[A-Z]/, "State"],
  [/^(form\w*|type|name)$/, "Form"],
  [/^(autoFocus|preventFocusOnPress)$/, "Behavior"],
  [/^style$/, "Appearance"],
  [/^(ref|slot|render)$/, "Advanced"],
];

function categoryFor(name: string): string {
  const match = RULES.find(([pattern]) => pattern.test(name));
  if (!match) {
    throw new Error(
      `No category rule matches prop "${name}"; set its category explicitly`,
    );
  }
  return match[1];
}

// argTypes that put each named prop in the category its name implies, e.g.
// categorize<ButtonProps>("onPress", "aria-label", "isDisabled")
export function categorize<Props>(
  ...names: Array<keyof Props & string>
): Partial<Record<keyof Props, InputType>> {
  return Object.fromEntries(
    names.map((name) => [name, { table: { category: categoryFor(name) } }]),
  ) as Partial<Record<keyof Props, InputType>>;
}
