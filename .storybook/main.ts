import { defineMain } from "@storybook/nextjs-vite/node";

export default defineMain({
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(ts|tsx)"],
  addons: [
    "@storybook/addon-a11y",
    "@storybook/addon-docs",
    "@storybook/addon-themes",
    // serves an MCP server at /mcp so AI agents can look up components and stories
    "@storybook/addon-mcp",
  ],
  framework: "@storybook/nextjs-vite",
});
