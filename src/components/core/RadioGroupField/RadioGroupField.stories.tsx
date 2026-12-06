import type { ComponentProps } from "react";
import preview from "#.storybook/preview";
import { categorize } from "#.storybook/argCategories";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";
import { RadioGroupField } from "./RadioGroupField";

const meta = preview.meta({
  title: "Core/RadioGroupField",
  component: RadioGroupField,
  args: {
    label: "Tag as",
    value: "none",
    options: [
      { value: "hope", label: "Hope" },
      { value: "fear", label: "Fear" },
      { value: "none", label: "None" },
    ],
    onChange: fn(),
  },
  argTypes: {
    ...categorize<ComponentProps<typeof RadioGroupField>>("onChange"),
    label: { table: { category: "Content" } },
    value: { table: { category: "Value" } },
    options: { table: { category: "Value" } },
  },
  // keep the group controlled: selecting an option updates the `value` arg
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <RadioGroupField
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

export const AdvantageDisadvantage = meta.story({
  args: {
    label: "Has",
    value: "advantage",
    options: [
      { value: "advantage", label: "Advantage" },
      { value: "disadvantage", label: "Disadvantage" },
      { value: "neither", label: "Neither" },
    ],
  },
});
