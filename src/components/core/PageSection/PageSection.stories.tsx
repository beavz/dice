import preview from "#.storybook/preview";
import { fn } from "storybook/test";
import { Button } from "@/components/core/Button";
import { CloseIcon } from "@/components/icons/CloseIcon";
import { DiceIcon } from "@/components/icons/DiceIcon";
import { PageSection } from "./PageSection";

const meta = preview.meta({
  title: "Core/PageSection",
  component: PageSection,
  args: {
    heading: "Compare rolls",
    children: <p>Section content goes here.</p>,
  },
  argTypes: {
    heading: { control: "text", table: { category: "Content" } },
    icons: { control: false, table: { category: "Content" } },
    actions: { control: false, table: { category: "Content" } },
    children: { control: false, table: { category: "Content" } },
  },
});

export const Default = meta.story();

export const WithIconAndActions = meta.story({
  args: {
    heading: "Roll 1",
    icons: <DiceIcon sides={20} />,
    actions: (
      <Button variant="icon" aria-label="Remove roll 1" onPress={fn()}>
        <CloseIcon />
      </Button>
    ),
  },
});
