import { definePreview } from "@storybook/nextjs-vite";
import addonA11y from "@storybook/addon-a11y";
import addonDocs from "@storybook/addon-docs";
import addonThemes, { withThemeByDataAttribute } from "@storybook/addon-themes";
// global tokens, fonts, and resets, so stories match the app
import "../src/app/globals.scss";

export default definePreview({
  addons: [addonA11y(), addonDocs(), addonThemes()],
  // generate a docs page for every component
  tags: ["autodocs"],
  decorators: [
    // sets data-theme on <html>, which globals.scss uses to pick the palette
    withThemeByDataAttribute({
      themes: { light: "light", dark: "dark" },
      defaultTheme: "light",
      attributeName: "data-theme",
      parentSelector: "html",
    }),
  ],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
  },
});
