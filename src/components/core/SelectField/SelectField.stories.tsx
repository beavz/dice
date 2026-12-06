import type { ComponentProps } from "react";
import preview from "#.storybook/preview";
import { categorize } from "#.storybook/argCategories";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";
import { SelectField } from "./SelectField";

const meta = preview.meta({
  title: "Core/SelectField",
  component: SelectField,
  args: {
    label: "Condition",
    value: "success",
    options: [
      { value: "success", label: "Success" },
      { value: "failure", label: "Failure" },
      { value: "criticalSuccess", label: "Critical success" },
      { value: "criticalFailure", label: "Critical failure" },
    ],
    onChange: fn(),
  },
  argTypes: {
    ...categorize<ComponentProps<typeof SelectField>>("onChange"),
    label: { table: { category: "Content" } },
    value: { table: { category: "Value" } },
    options: { table: { category: "Value" } },
  },
  // keep the field controlled: picking an option updates the `value` arg
  render: function Render(args) {
    const [, updateArgs] = useArgs();
    return (
      <SelectField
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

export const WithDescriptions = meta.story({
  args: {
    label: "Combine using",
    value: "sum",
    options: [
      { value: "sum", label: "Sum", description: "Sum the values" },
      {
        value: "max",
        label: "Max",
        description: "Use the outcome with the highest value",
      },
      {
        value: "min",
        label: "Min",
        description: "Use the outcome with the lowest value",
      },
    ],
  },
});

export const NoLabel = meta.story({ args: { label: undefined } });
