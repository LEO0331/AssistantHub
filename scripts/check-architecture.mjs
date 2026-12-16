import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import ts from '../tools/quality/node_modules/typescript/lib/typescript.js';
const root = resolve(import.meta.dirname, '..');
function files(path) {
  return readdirSync(path, { withFileTypes: true }).flatMap(e => {
    const p = join(path, e.name);
    return e.isDirectory() ? files(p) : /\.(mjs|js|jsx|ts)$/.test(p) ? [p] : [];
  });
}
const violations = [];
for (const file of ['src', 'api/src', 'shared'].flatMap(p => files(join(root, p)))) {
  const path = relative(root, file).replaceAll('\\', '/');
  if (/\.test\./.test(path)) continue;
  const source = ts.createSourceFile(path, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true);
  function inspect(node) {
    let specifier;
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier) specifier = node.moduleSpecifier;
    if (ts.isCallExpression(node) && (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
      (ts.isIdentifier(node.expression) && node.expression.text === 'require'))) specifier = node.arguments[0];
    if (specifier && ts.isStringLiteralLike(specifier) && specifier.text.startsWith('.')) {
      const target = relative(root, resolve(dirname(file), specifier.text)).replaceAll('\\', '/');
      if ((path.startsWith('src/') && target.startsWith('api/')) ||
          (path.startsWith('api/') && target.startsWith('src/')) ||
          (path.startsWith('shared/') && /^(src|api)\//.test(target)) ||
          (path.startsWith('api/src/services/') && target.startsWith('api/src/routes/')) ||
          (path.startsWith('api/src/routes/') && /api\/src\/db\//.test(target) && !['api/src/routes/auth.mjs','api/src/routes/candidates.mjs'].includes(path))) {
        violations.push(path + ' -> ' + target);
      }
    }
    if (path.startsWith('api/src/') && path !== 'api/src/services/workflowService.mjs' &&
        ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) &&
        ts.isIdentifier(node.expression.expression) &&
        ['Application', 'AuditEvent', 'IdempotencyRecord'].includes(node.expression.expression.text) &&
        ['update', 'create', 'destroy', 'upsert', 'bulkCreate'].includes(node.expression.name.text)) {
      violations.push(path + ': authoritative workflow mutation outside service');
    }
    ts.forEachChild(node, inspect);
  }
  inspect(source);
}
assert.deepEqual(violations, [], 'Architecture boundary violations');
console.log('Architecture boundary check passed');
