import type { ComponentProps } from "react";
import preview from "#.storybook/preview";
import { categorize } from "#.storybook/argCategories";
import { useArgs } from "storybook/preview-api";
import { fn } from "storybook/test";
import { TextField, type TextFieldProps } from "./TextField";

const meta = preview.meta({
  title: "Core/TextField",
  component: TextField,
  args: {
    label: "Type a roll",
    placeholder: "e.g. 2d8 + 1d6 + 4",
    value: "",
    onChange: fn(),
    onBlur: fn(),
    onKeyDown: fn(),
  },
  argTypes: {
    ...categorize<ComponentProps<typeof TextField>>(
      "onChange",
      "onBlur",
      "onKeyDown",
      "ariaLabel",
      "ref",
    ),
    label: { table: { category: "Content" } },
    placeholder: { table: { category: "Content" } },
    value: { table: { category: "Value" } },
    error: { table: { category: "Validation" } },
    className: { table: { category: "Appearance" } },
  },
  // keep the field controlled: typing updates the `value` arg
  render: function Render(args) {
    const [, updateArgs] = useArgs<TextFieldProps>();
    return (
      <TextField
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

export const WithValue = meta.story({ args: { value: "2d8 + 4" } });

export const WithError = meta.story({
  args: {
    value: "2d7",
    error: "d7 isn't supported — use d4, d6, d8, d10, d12, d20, d100.",
  },
});

// without a visible label, ariaLabel names the field for assistive tech
export const NoLabel = meta.story({
  args: { label: undefined, ariaLabel: "Damage roll" },
});
