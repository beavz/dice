import preview from "#.storybook/preview";
import { fn } from "storybook/test";
import { CloseIcon } from "@/components/icons/CloseIcon";
import { EditIcon } from "@/components/icons/EditIcon";
import { Button } from "./Button";

const meta = preview.meta({
  title: "Core/Button",
  component: Button,
  args: { onPress: fn(), children: "Add roll" },
  argTypes: {
    variant: {
      control: "select",
      options: ["solid", "outline", "icon", "ghost-icon", "subtle-icon"],
    },
    children: { control: "text" },
  },
});

export const Solid = meta.story({ args: { variant: "solid" } });

export const Outline = meta.story({
  args: { variant: "outline", children: "+ Add condition" },
});

export const Disabled = meta.story({ args: { isDisabled: true } });

// icon variants need an aria-label, since the icon is hidden from assistive tech
export const Icon = meta.story({
  args: {
    variant: "icon",
    "aria-label": "Remove",
    children: <CloseIcon />,
  },
});

export const GhostIcon = meta.story({
  args: {
    variant: "ghost-icon",
    "aria-label": "Remove",
    children: <CloseIcon />,
  },
});

export const SubtleIcon = meta.story({
  args: {
    variant: "subtle-icon",
    "aria-label": "Rename",
    children: <EditIcon />,
  },
});
