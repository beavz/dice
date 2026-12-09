/**
 * Finds (and optionally removes) CSS module classes that no code uses.
 *
 * Knip reports unused files and exports but treats a `.module.scss` import as
 * opaque, so a class that no component reads via `styles.foo` survives
 * forever. This script closes that gap:
 *
 *   1. Every `*.module.scss` file under `src/` is matched with the TS/TSX
 *      files that import it, and the class names those files read
 *      (`styles.foo`, `styles["foo"]`, `import { foo } from "./x.module.scss"`)
 *      are collected.
 *   2. Each rule's selectors are resolved against their parents (so `&-suffix`,
 *      `&:hover .child` and plain nesting all work) and a selector is dead
 *      when it requires a class that is never read — it can never match.
 *   3. Dead selectors are dropped from their rule; a rule with no live
 *      selectors is removed along with everything nested in it, plus the
 *      comment directly above it. At-rules and rules emptied by this are
 *      removed too.
 *
 * Classes only inside `:not()`/`:is()`/etc. or `:global` never make a selector
 * dead. If a file reads its styles object dynamically (`styles[key]`,
 * `{...styles}`, passing `styles` around), its module is skipped entirely.
 *
 * Usage:
 *   node scripts/prune-scss.ts         report unused classes (exit 1 if any)
 *   node scripts/prune-scss.ts --fix   remove them and reformat with prettier
 */
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import postcss, {
  type AtRule,
  type ChildNode,
  type Container,
  type Node,
  type Rule,
} from "postcss";
import scss from "postcss-scss";
import selectorParser from "postcss-selector-parser";
import * as prettier from "prettier";
import ts from "typescript";

const ROOT = path.resolve(import.meta.dirname, "..");
const SOURCE_DIRS = ["src", ".storybook"];
const ALIASES: Record<string, string> = { "@/": "src/" };
const SKIP_DIRS = new Set(["node_modules", ".next", "dist", "out"]);

const fix = process.argv.includes("--fix");

function walk(dir: string, out: Array<string> = []): Array<string> {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) walk(full, out);
    } else {
      out.push(full);
    }
  }
  return out;
}

const files = SOURCE_DIRS.flatMap((dir) => walk(path.join(ROOT, dir)));
const scssModules = files.filter((f) => f.endsWith(".module.scss"));
const codeFiles = files.filter((f) => /\.(m?[jt]sx?)$/.test(f));

// ---------------------------------------------------------------------------
// Usage collection
// ---------------------------------------------------------------------------

type Usage = {
  importers: Set<string>;
  used: Set<string>;
  /** Files that read the styles object in a way we can't follow. */
  dynamic: Set<string>;
};

const usage = new Map<string, Usage>(
  scssModules.map((f) => [
    f,
    { importers: new Set(), used: new Set(), dynamic: new Set() },
  ]),
);

function resolveSpecifier(from: string, spec: string): string | undefined {
  for (const [prefix, target] of Object.entries(ALIASES)) {
    if (spec.startsWith(prefix)) {
      return path.join(ROOT, target, spec.slice(prefix.length));
    }
  }
  if (spec.startsWith(".")) return path.resolve(path.dirname(from), spec);
  return undefined;
}

function relative(file: string) {
  return path.relative(ROOT, file);
}

for (const file of codeFiles) {
  const text = readFileSync(file, "utf8");
  if (!text.includes(".module.scss")) continue;
  const source = ts.createSourceFile(
    file,
    text,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );

  // Local identifier bound to a module's default/namespace import → module.
  const bindings = new Map<string, Usage>();

  for (const stmt of source.statements) {
    if (
      !ts.isImportDeclaration(stmt) ||
      !ts.isStringLiteral(stmt.moduleSpecifier)
    ) {
      continue;
    }
    const resolved = resolveSpecifier(file, stmt.moduleSpecifier.text);
    const entry = resolved && usage.get(resolved);
    if (!entry) continue;
    entry.importers.add(file);
    const clause = stmt.importClause;
    if (!clause) continue;
    if (clause.name) bindings.set(clause.name.text, entry);
    const named = clause.namedBindings;
    if (named && ts.isNamespaceImport(named)) {
      bindings.set(named.name.text, entry);
    } else if (named) {
      for (const el of named.elements) {
        const imported = (el.propertyName ?? el.name).text;
        if (imported === "default") bindings.set(el.name.text, entry);
        else entry.used.add(imported);
      }
    }
  }

  if (bindings.size === 0) continue;

  const visit = (node: ts.Node) => {
    if (ts.isImportDeclaration(node)) return;
    const entry = ts.isIdentifier(node) ? bindings.get(node.text) : undefined;
    if (entry) {
      const parent = node.parent;
      if (ts.isPropertyAccessExpression(parent) && parent.expression === node) {
        entry.used.add(parent.name.text);
      } else if (
        ts.isElementAccessExpression(parent) &&
        parent.expression === node &&
        ts.isStringLiteralLike(parent.argumentExpression)
      ) {
        entry.used.add(parent.argumentExpression.text);
      } else if (
        // `foo.styles` / `{ styles: x }` — a different `styles`.
        !(ts.isPropertyAccessExpression(parent) && parent.name === node) &&
        !(ts.isPropertyAssignment(parent) && parent.name === node)
      ) {
        entry.dynamic.add(file);
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
}

// ---------------------------------------------------------------------------
// Selector analysis
// ---------------------------------------------------------------------------

/** Classes a selector requires to be present for it to match. */
function requiredClasses(selector: string): Set<string> | undefined {
  // SCSS interpolation or placeholders: can't reason about it, keep it.
  if (selector.includes("#{") || selector.includes("%")) return undefined;
  const classes = new Set<string>();
  try {
    selectorParser((root) => {
      root.each((complex) => {
        let global = false;
        for (const node of complex.nodes) {
          if (node.type === "pseudo") {
            // `:global .a` switches the rest of the selector to global scope;
            // `:global(.a)` / `:not(.a)` / `:is(...)` contents never count.
            if (node.value === ":global" && node.nodes.length === 0) {
              global = true;
            } else if (node.value === ":local" && node.nodes.length === 0) {
              global = false;
            }
            continue;
          }
          if (node.type === "class" && !global) classes.add(node.value);
        }
      });
    }).processSync(selector);
  } catch {
    return undefined;
  }
  return classes;
}

function splitSelectors(selector: string): Array<string> {
  try {
    const out: Array<string> = [];
    selectorParser((root) => {
      root.each((s) => {
        out.push(s.toString().trim());
      });
    }).processSync(selector);
    return out;
  } catch {
    return [selector];
  }
}

/** Resolve a nested SCSS selector against its parent's resolved selectors. */
function resolve(
  parents: Array<string> | undefined,
  selector: string,
): Array<string> {
  if (!parents) return [selector];
  return parents.map((p) =>
    selector.includes("&")
      ? selector.replaceAll("&", () => p)
      : `${p} ${selector}`,
  );
}

function parentSelectors(node: ChildNode): Array<string> | undefined {
  for (let p: Node | undefined = node.parent; p; p = p.parent) {
    if (isRule(p)) return resolvedSelectors(p);
    if (isAtRule(p) && p.name === "at-root") return;
  }
  return undefined;
}

function isRule(node: Node): node is Rule {
  return node.type === "rule";
}

function isAtRule(node: Node): node is AtRule {
  return node.type === "atrule";
}

const resolvedCache = new WeakMap<Rule, Array<string>>();
function resolvedSelectors(rule: Rule): Array<string> {
  let cached = resolvedCache.get(rule);
  if (!cached) {
    const parents = parentSelectors(rule);
    cached = splitSelectors(rule.selector).flatMap((s) => resolve(parents, s));
    resolvedCache.set(rule, cached);
  }
  return cached;
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

type Finding = {
  file: string;
  unusedClasses: Array<string>;
  removed: Array<{ line: number; selector: string; whole: boolean }>;
};

const findings: Array<Finding> = [];
const skipped: Array<string> = [];

for (const file of scssModules) {
  const entry = usage.get(file);
  if (!entry) continue;
  if (entry.importers.size === 0) {
    skipped.push(`${relative(file)}: not imported anywhere (see knip)`);
    continue;
  }
  if (entry.dynamic.size > 0) {
    const where = [...entry.dynamic].map(relative).join(", ");
    skipped.push(`${relative(file)}: styles used dynamically in ${where}`);
    continue;
  }

  const text = readFileSync(file, "utf8");
  const root = postcss().process(text, { syntax: scss }).root;

  // `composes: a b;` makes those classes used whenever the composer is.
  root.walkDecls("composes", (decl) => {
    const [names] = decl.value.split(/\s+from\s+/);
    for (const name of names.split(/\s+/)) entry.used.add(name);
  });

  const defined = new Set<string>();
  root.walkRules((rule) => {
    for (const s of resolvedSelectors(rule)) {
      for (const c of requiredClasses(s) ?? []) defined.add(c);
    }
  });
  const unusedClasses = [...defined].filter((c) => !entry.used.has(c)).sort();
  if (unusedClasses.length === 0) continue;
  const unused = new Set(unusedClasses);

  const isDead = (resolved: string) => {
    const classes = requiredClasses(resolved);
    return !!classes && [...classes].some((c) => unused.has(c));
  };

  const finding: Finding = { file, unusedClasses, removed: [] };

  // Decide everything against the original tree before mutating it.
  const plan: Array<{ rule: Rule; keep: Array<string> | null }> = [];
  root.walkRules((rule) => {
    if (plan.some((p) => p.keep === null && contains(p.rule, rule))) return;
    const parents = parentSelectors(rule);
    const own = splitSelectors(rule.selector);
    const keep = own.filter((s) => !resolve(parents, s).every(isDead));
    if (keep.length === own.length) return;
    plan.push({ rule, keep: keep.length === 0 ? null : keep });
    const line = rule.source?.start?.line ?? 0;
    if (keep.length === 0) {
      finding.removed.push({ line, selector: rule.selector, whole: true });
    } else {
      for (const s of own.filter((s) => !keep.includes(s))) {
        finding.removed.push({ line, selector: s, whole: false });
      }
    }
  });
  findings.push(finding);

  if (!fix) continue;

  for (const { rule, keep } of plan) {
    if (keep) {
      rule.selector = keep.join(",\n");
    } else {
      removeWithLeadingComment(rule);
    }
  }
  pruneEmpty(root);

  const config = await prettier.resolveConfig(file);
  const output = await prettier.format(root.toString(), {
    ...config,
    filepath: file,
  });
  writeFileSync(file, output);
}

function contains(ancestor: Container, node: ChildNode) {
  for (let p: Node | undefined = node.parent; p; p = p.parent) {
    if (p === ancestor) return true;
  }
  return false;
}

function removeWithLeadingComment(node: ChildNode) {
  // A comment directly above (no blank line between) describes this node.
  const attached = (n: ChildNode) => !/\n\s*\n/.test(n.raws.before ?? "");
  let prev = node.prev();
  let current: ChildNode = node;
  while (prev && prev.type === "comment" && attached(current)) {
    const next = prev.prev();
    current = prev;
    prev.remove();
    prev = next;
  }
  node.remove();
}

function pruneEmpty(container: Container) {
  container.each((child) => {
    if (child.type !== "rule" && child.type !== "atrule") return;
    if (!child.nodes) return; // e.g. `@use "x";`
    pruneEmpty(child);
    if (child.nodes.length === 0) child.remove();
  });
}

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------

for (const { file, unusedClasses, removed } of findings) {
  console.log(`\n${relative(file)}`);
  console.log(
    `  unused classes: ${unusedClasses.map((c) => `.${c}`).join(", ")}`,
  );
  for (const r of removed) {
    const what = r.whole ? "rule" : "selector";
    const verb = fix ? "removed" : "would remove";
    console.log(
      `  ${verb} ${what} at line ${r.line}: ${r.selector.replace(/\s+/g, " ")}`,
    );
  }
}

if (skipped.length > 0) {
  console.log("\nSkipped:");
  for (const s of skipped) console.log(`  ${s}`);
}

const count = findings.reduce((n, f) => n + f.unusedClasses.length, 0);
if (count === 0) {
  console.log("\nNo unused SCSS module classes.");
} else if (fix) {
  console.log(
    `\nRemoved ${count} unused class(es) from ${findings.length} file(s).`,
  );
} else {
  console.log(
    `\nFound ${count} unused class(es) in ${findings.length} file(s). Run with --fix to remove them.`,
  );
  process.exitCode = 1;
}
