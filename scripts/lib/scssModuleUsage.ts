/**
 * Shared helper for the SCSS module scripts: finds every `*.module.scss` file
 * and the class names the code reads from it.
 */
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import ts from "typescript";

export const ROOT = path.resolve(import.meta.dirname, "../..");
const SOURCE_DIRS = ["src", ".storybook"];
const ALIASES: Record<string, string> = { "@/": "src/" };
const SKIP_DIRS = new Set(["node_modules", ".next", "dist", "out"]);

export type Location = { file: string; line: number; column: number };

export type ModuleUsage = {
  importers: Set<string>;
  /** Class name → every place the code reads it. */
  used: Map<string, Array<Location>>;
  /** Files that read the styles object in a way we can't follow. */
  dynamic: Set<string>;
};

export function relative(file: string) {
  return path.relative(ROOT, file);
}

export function formatLocation({ file, line, column }: Location) {
  return `${relative(file)}:${line}:${column}`;
}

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

function resolveSpecifier(from: string, spec: string): string | undefined {
  for (const [prefix, target] of Object.entries(ALIASES)) {
    if (spec.startsWith(prefix)) {
      return path.join(ROOT, target, spec.slice(prefix.length));
    }
  }
  if (spec.startsWith(".")) return path.resolve(path.dirname(from), spec);
  return undefined;
}

/**
 * Maps every `*.module.scss` file to the code that imports it and the class
 * names that code reads (`styles.foo`, `styles["foo"]`, named imports).
 */
export function findScssModuleUsage(): Map<string, ModuleUsage> {
  const files = SOURCE_DIRS.flatMap((dir) => walk(path.join(ROOT, dir)));
  const codeFiles = files.filter((f) => /\.(m?[jt]sx?)$/.test(f));
  const usage = new Map<string, ModuleUsage>(
    files
      .filter((f) => f.endsWith(".module.scss"))
      .sort()
      .map((f) => [
        f,
        { importers: new Set(), used: new Map(), dynamic: new Set() },
      ]),
  );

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

    const record = (entry: ModuleUsage, name: string, node: ts.Node) => {
      const { line, character } = source.getLineAndCharacterOfPosition(
        node.getStart(source),
      );
      const locations = entry.used.get(name) ?? [];
      locations.push({ file, line: line + 1, column: character + 1 });
      entry.used.set(name, locations);
    };

    // Local identifier bound to a module's default/namespace import → module.
    const bindings = new Map<string, ModuleUsage>();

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
          const imported = el.propertyName ?? el.name;
          if (imported.text === "default") bindings.set(el.name.text, entry);
          else record(entry, imported.text, imported);
        }
      }
    }

    if (bindings.size === 0) continue;

    const visit = (node: ts.Node) => {
      if (ts.isImportDeclaration(node)) return;
      const entry = ts.isIdentifier(node) ? bindings.get(node.text) : undefined;
      if (entry) {
        const parent = node.parent;
        if (
          ts.isPropertyAccessExpression(parent) &&
          parent.expression === node
        ) {
          record(entry, parent.name.text, parent.name);
        } else if (
          ts.isElementAccessExpression(parent) &&
          parent.expression === node &&
          ts.isStringLiteralLike(parent.argumentExpression)
        ) {
          record(
            entry,
            parent.argumentExpression.text,
            parent.argumentExpression,
          );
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

  return usage;
}
