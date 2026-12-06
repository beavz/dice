import preview from "#.storybook/preview";
import { Card } from "./Card";

const meta = preview.meta({
  title: "Core/Card",
  component: Card,
  args: {
    title: "Outcome likelihood",
    children: <p>Card content goes here.</p>,
  },
  argTypes: {
    title: { control: "text", table: { category: "Content" } },
    children: { control: false, table: { category: "Content" } },
    className: { table: { category: "Appearance" } },
  },
});

export const Default = meta.story();

export const NoTitle = meta.story({ args: { title: undefined } });
