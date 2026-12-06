import type { ComponentProps } from "react";
import preview from "#.storybook/preview";
import { categorize } from "#.storybook/argCategories";
import { fn } from "storybook/test";
import { CloseIcon } from "@/components/icons/CloseIcon";
import { EditIcon } from "@/components/icons/EditIcon";
import { Button } from "./Button";

const meta = preview.meta({
  title: "Core/Button",
  component: Button,
  args: { onPress: fn(), children: "Add roll" },
  argTypes: {
    ...categorize<ComponentProps<typeof Button>>(
      "onPress",
      "onPressStart",
      "onPressEnd",
      "onPressChange",
      "onPressUp",
      "onClick",
      "onFocus",
      "onBlur",
      "onFocusChange",
      "onKeyDown",
      "onKeyUp",
      "onHoverStart",
      "onHoverEnd",
      "onHoverChange",
      "aria-label",
      "aria-disabled",
      "aria-expanded",
      "aria-haspopup",
      "aria-controls",
      "aria-pressed",
      "aria-current",
      "isDisabled",
      "isPending",
      "type",
      "form",
      "formAction",
      "formEncType",
      "formMethod",
      "formNoValidate",
      "formTarget",
      "name",
      "autoFocus",
      "preventFocusOnPress",
      "style",
      "slot",
      "render",
      "ref",
    ),
    // a button's value is submitted with its form
    value: { table: { category: "Form" } },
    variant: {
      control: "select",
      options: ["solid", "outline", "icon", "ghost-icon", "subtle-icon"],
      table: { category: "Appearance" },
    },
    className: { table: { category: "Appearance" } },
    children: { control: "text", table: { category: "Content" } },
  },
});

export const Solid = meta.story({ args: { variant: "solid" } });

export const Outline = meta.story({
  args: { variant: "outline", children: "+ Add condition" },
});

export const Disabled = meta.story({ args: { isDisabled: true } });

/** icon variants need an aria-label, since the icon is hidden from assistive tech */
export const Icon = meta.story({
  description: "",
  args: {
    variant: "icon",
    "aria-label": "Remove",
    children: <CloseIcon />,
  },
});

/** icon variants need an aria-label, since the icon is hidden from assistive tech */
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
