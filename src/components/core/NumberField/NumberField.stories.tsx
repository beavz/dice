import type { ComponentProps } from "react";
import preview from "#.storybook/preview";
import { categorize } from "#.storybook/argCategories";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";
import { NumberField } from "./NumberField";

const meta = preview.meta({
  title: "Core/NumberField",
  component: NumberField,
  args: {
    label: "Difficulty (DC)",
    value: 15,
    minValue: 0,
    maxValue: 30,
    onChange: fn(),
  },
  argTypes: {
    ...categorize<ComponentProps<typeof NumberField>>(
      "onChange",
      "ariaLabel",
      "isDisabled",
    ),
    label: { table: { category: "Content" } },
    value: { table: { category: "Value" } },
    minValue: { table: { category: "Value" } },
    maxValue: { table: { category: "Value" } },
  },
  // keep the field controlled: stepping or typing updates the `value` arg
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <NumberField
        {...args}
        onChange={(value) => {
          args.onChange(value);
          updateArgs({ value });
        }}
      />
    );
  },
});

export const Default = meta.story();

export const Negative = meta.story({
  args: { label: "Modifier", value: -2, minValue: -20, maxValue: 20 },
});

export const AtMinimum = meta.story({ args: { value: 0 } });

export const Disabled = meta.story({ args: { isDisabled: true } });

// without a visible label, ariaLabel names the field for assistive tech
export const NoLabel = meta.story({
  args: { label: undefined, ariaLabel: "Critical success value", value: 20 },
});
