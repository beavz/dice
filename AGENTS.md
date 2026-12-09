<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Project structure

- `src/components/` holds generic, reusable UI (`core/`, `icons/`) with no
  knowledge of the app's domain.
- `src/features/<feature>/` holds everything for one feature: its
  `components/`, `hooks/`, and any other feature-specific code. Each feature
  has an `index.ts` that exports its public API.
- `src/lib/` holds framework-free domain logic and types.
- `src/app/` holds Next.js routes and page-level components.

Code outside a feature imports from the feature's index
(`@/features/scenarios`), not from paths inside it. Code inside a feature
imports its own modules with relative paths, never through its own index.
Keep dependencies between features one-way (e.g. `scenarios` may import from
`rolls`, so `rolls` must not import from `scenarios`).

# Component styling convention

Every component in `src/components/` and `src/features/*/components/` is
self-contained: it must not import a `.module.scss` file from another
component's folder or from `src/app/` (e.g. don't reach into
`src/app/page.module.scss`). Instead, give the component its own
`ComponentName.module.scss` colocated next to `ComponentName.tsx` and put only
the styles that component needs there. Subcomponents that live in the same
folder (e.g. `RollTitle` next to `ScenarioSection`) get their own colocated
stylesheet too.

This holds even when the result duplicates a rule that also exists in an
`src/app/*.module.scss` file (for example, both `page.module.scss`'s
`.addRoll` and a component's own button style can describe the same look).
Prefer that duplication over a cross-directory import — it keeps each
component movable and reviewable on its own, without a hidden dependency on
another folder's stylesheets.

`src/app/*.tsx` files (page-level components) are not held to this rule; they
may keep using their colocated `page.module.scss`-style files as before.

# Storybook stories

Reusable components should get a colocated `ComponentName.stories.tsx` next
to `ComponentName.tsx`. That covers everything in `src/components/` and
feature components that are presentational and driven entirely by props
(e.g. the charts in `src/features/scenarios/components/`). Stories are
recommended but not required for every component — one-off feature
components that compose state and other components (e.g. `ScenarioSection`)
can skip them. When you do
write a story, it uses the CSF Next format: import
`preview` from `#.storybook/preview`, create the meta with `preview.meta()`,
and each story with `meta.story()`. Use `fn()` from `storybook/test` for
callback props. For controlled inputs, add a `render` that calls `useArgs()`
from `storybook/preview-api` and updates the `value` arg in `onChange`, so the
story stays interactive.

Every prop in a story's docs table must have a category, set in the meta's
`argTypes` (Storybook's server-side docgen ignores preview argTypes
enhancers, so this can't be done globally). For props inherited from
react-aria and other generic props, spread
`categorize<ComponentProps<typeof Component>>(...propNames)` from
`#.storybook/argCategories`. It picks the category from the prop name (Event
handlers, ARIA, State, Form, Behavior, Appearance, Advanced) and throws if no
rule matches. Set the component's own props explicitly, using Content,
Appearance, Value, Validation, or Data.

# Checks

ensure that code typechecks, lints, and is properly formatted before committing.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
