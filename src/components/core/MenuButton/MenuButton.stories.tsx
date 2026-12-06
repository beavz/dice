import type { ComponentProps } from "react";
import preview from "#.storybook/preview";
import { categorize } from "#.storybook/argCategories";
import { fn } from "storybook/test";
import { MenuButton } from "./MenuButton";

const meta = preview.meta({
  title: "Core/MenuButton",
  component: MenuButton,
  args: {
    label: "+ Add step",
    items: [
      { id: "modify", label: "Modify" },
      { id: "against", label: "Evaluate" },
      { id: "threshold", label: "Threshold" },
      { id: "and", label: "And" },
      { id: "conditional", label: "If..." },
    ],
    onAction: fn(),
  },
  argTypes: {
    ...categorize<ComponentProps<typeof MenuButton>>("onAction"),
    label: { control: "text", table: { category: "Content" } },
    items: { table: { category: "Data" } },
    variant: {
      control: "select",
      options: ["solid", "outline", "icon", "ghost-icon", "subtle-icon"],
      table: { category: "Appearance" },
    },
  },
});

export const Default = meta.story();

export const Outline = meta.story({ args: { variant: "outline" } });
