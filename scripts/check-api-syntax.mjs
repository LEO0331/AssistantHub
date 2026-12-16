import { readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
const base = resolve(import.meta.dirname, '../api');
function visit(path) {
  for (const item of readdirSync(path, { withFileTypes: true })) {
    if (item.name === 'node_modules') continue;
    const child = join(path, item.name);
    if (item.isDirectory()) visit(child);
    else if (/\.(mjs|cjs|js)$/.test(child)) {
      const result = spawnSync(process.execPath, ['--check', child], { stdio: 'inherit' });
      if (result.status !== 0) process.exit(result.status ?? 1);
    }
  }
}
visit(base);
