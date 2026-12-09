/**
 * Reports CSS module classes that code reads but the stylesheet never
 * defines, e.g. `styles.tittle` when the file only has `.title`. Such a read
 * is `undefined` at runtime, so the element silently gets no class.
 *
 * Each `*.module.scss` file is compiled with Sass, so classes produced by
 * mixins, `@use`d partials, `&-suffix` nesting or `#{}` interpolation all
 * count as defined. Keyframe names count too, since CSS modules export them.
 * Classes under `:global` don't, since they aren't exported.
 *
 * Reads are only followed when they're static (`styles.foo`, `styles["foo"]`,
 * named imports). Dynamic reads like `styles[key]` can't be checked and are
 * listed separately.
 *
 * Usage:
 *   node scripts/check-scss-classes.ts   report missing classes (exit 1 if any)
 */
import path from "node:path";
import postcss from "postcss";
import selectorParser from "postcss-selector-parser";
import * as sass from "sass";
import {
  ROOT,
  findScssModuleUsage,
  formatLocation,
  relative,
} from "./lib/scssModuleUsage.ts";

/** Class names exported by a compiled CSS module. */
function exportedNames(css: string): Set<string> {
  const names = new Set<string>();

  const collect = selectorParser((root) => {
    const visit = (
      container:
        selectorParser.Root | selectorParser.Selector | selectorParser.Pseudo,
      global: boolean,
    ) => {
      let scoped = global;
      for (const node of container.nodes) {
        if (node.type === "pseudo" && node.value === ":global") {
          // `:global(.a)` covers only its argument; bare `:global` covers the
          // rest of the selector (until a `:local`).
          if (node.nodes.length === 0) scoped = true;
          else visit(node, true);
          continue;
        }
        if (node.type === "pseudo" && node.value === ":local") {
          if (node.nodes.length === 0) scoped = false;
          else visit(node, false);
          continue;
        }
        if (node.type === "class" && !scoped) names.add(node.value);
        if (selectorParser.isContainer(node)) {
          // A new complex selector in a list starts back at the outer scope.
          visit(node, node.type === "selector" ? global : scoped);
        }
      }
    };
    visit(root, false);
  });

  const root = postcss.parse(css);
  root.walkRules((rule) => {
    collect.processSync(rule.selector);
  });
  root.walkAtRules(/keyframes$/, (atRule) => {
    names.add(atRule.params.trim());
  });
  return names;
}

type Missing = { name: string; locations: Array<string> };

const results: Array<{ file: string; missing: Array<Missing> }> = [];
const dynamic: Array<string> = [];
const errors: Array<string> = [];

for (const [file, entry] of findScssModuleUsage()) {
  if (entry.used.size === 0) continue;

  let css: string;
  try {
    css = sass.compile(file, {
      loadPaths: [ROOT, path.join(ROOT, "node_modules")],
    }).css;
  } catch (error) {
    errors.push(`${relative(file)}: ${(error as Error).message}`);
    continue;
  }

  const defined = exportedNames(css);
  const missing = [...entry.used]
    .filter(([name]) => !defined.has(name))
    .map(([name, locations]) => ({
      name,
      locations: locations.map(formatLocation),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
  if (missing.length > 0) results.push({ file, missing });

  if (entry.dynamic.size > 0) {
    const where = [...entry.dynamic].map(relative).join(", ");
    dynamic.push(`${relative(file)}: read dynamically in ${where}`);
  }
}

for (const { file, missing } of results) {
  console.log(`\n${relative(file)}`);
  for (const { name, locations } of missing) {
    console.log(`  .${name} is not defined, but is read at:`);
    for (const location of locations) console.log(`    ${location}`);
  }
}

if (dynamic.length > 0) {
  console.log("\nNot fully checked (dynamic reads):");
  for (const line of dynamic) console.log(`  ${line}`);
}

if (errors.length > 0) {
  console.log("\nFailed to compile:");
  for (const line of errors) console.log(`  ${line}`);
}

const count = results.reduce((n, r) => n + r.missing.length, 0);
if (count === 0) {
  console.log("\nNo missing SCSS module classes.");
} else {
  console.log(
    `\nFound ${count} missing class(es) in ${results.length} file(s).`,
  );
}
if (count > 0 || errors.length > 0) process.exitCode = 1;
