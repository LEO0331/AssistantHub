// Syntax-aware migration from App.jsx named helpers to the extracted domain.
// Default dry run fails if legacy imports remain. --write edits only imports.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { resolve, dirname, join, relative } from 'node:path';
import ts from '../tools/quality/node_modules/typescript/lib/typescript.js';
const root = resolve(import.meta.dirname, '../src');
const names = new Set(['HIRE_STATUSES','DEFAULT_IMPORT_MAX_BYTES','MAX_IMPORT_SHORTLIST','MAX_IMPORT_INQUIRIES','isRateMatch','getNextStatus','readJsonFile','validateDemoImportFile','validateImportedDemoData']);
function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : /\.(jsx?|mjs|tsx?)$/.test(path) ? [path] : [];
  });
}
let changed = 0;
for (const path of walk(root)) {
  const original = readFileSync(path, 'utf8');
  const source = ts.createSourceFile(path, original, ts.ScriptTarget.Latest, true);
  const edits = [];
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) continue;
    const target = resolve(dirname(path), statement.moduleSpecifier.text).replace(/\.(jsx?|tsx?)$/, '');
    if (target !== join(root, 'App')) continue;
    const clause = statement.importClause;
    if (!clause?.namedBindings || !ts.isNamedImports(clause.namedBindings)) continue;
    const elements = clause.namedBindings.elements;
    const moving = elements.filter(e => names.has((e.propertyName || e.name).text));
    if (!moving.length) continue;
    const keeping = elements.filter(e => !moving.includes(e));
    let dest = relative(dirname(path), join(root, 'domain/demoData')).replaceAll('\\', '/');
    if (!dest.startsWith('.')) dest = './' + dest;
    const factory = ts.factory;
    const make = (defaultName, specs, module) => factory.createImportDeclaration(undefined,
      factory.createImportClause(false, defaultName, specs.length ? factory.createNamedImports(specs) : undefined),
      factory.createStringLiteral(module));
    const printer = ts.createPrinter();
    const nodes = [
      ...(clause.name || keeping.length ? [make(clause.name, keeping, statement.moduleSpecifier.text)] : []),
      make(undefined, moving, dest)
    ];
    edits.push({ start: statement.getStart(source), end: statement.getEnd(), text: nodes.map(n => printer.printNode(ts.EmitHint.Unspecified,n,source)).join('\n') });
  }
  if (!edits.length) continue;
  changed += edits.length;
  console.log(relative(root, path) + ': ' + edits.length + ' legacy imports');
  if (process.argv.includes('--write')) {
    let updated = original;
    for (const edit of edits.reverse()) updated = updated.slice(0, edit.start) + edit.text + updated.slice(edit.end);
    writeFileSync(path, updated);
  }
}
if (changed && !process.argv.includes('--write')) process.exitCode = 1;
else console.log('Demo import migration complete');
