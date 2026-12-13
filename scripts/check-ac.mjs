// spec.md의 AC마다 `// AC: US-n-m/AC-k` 주석이 달린 인수 테스트가 있는지 확인한다.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const intentDir = join(root, 'intent');
const testDir = join(root, 'tests');

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)],
  );
}

const required = [];
for (const entry of readdirSync(intentDir, { withFileTypes: true })) {
  const story = entry.isDirectory() && entry.name.match(/^\[US (\d+)-(\d+)\]/);
  const specPath = story && join(intentDir, entry.name, 'spec.md');
  if (!specPath || !existsSync(specPath)) continue;
  const id = `US-${story[1]}-${story[2]}`;
  for (const [, k] of readFileSync(specPath, 'utf8').matchAll(/^### AC-(\d+)\b/gm)) {
    required.push(`${id}/AC-${k}`);
  }
}

const covered = new Set();
for (const file of walk(testDir).filter((f) => /\.(spec|test)\.[cm]?[jt]sx?$/.test(f))) {
  for (const [, ac] of readFileSync(file, 'utf8').matchAll(/\/\/ AC: (US-\d+-\d+\/AC-\d+)/g)) {
    covered.add(ac);
  }
}

const missing = required.filter((ac) => !covered.has(ac));
if (missing.length) {
  console.error(`인수 테스트가 없는 AC ${missing.length}개:\n${missing.map((ac) => `  - ${ac}`).join('\n')}`);
  process.exit(1);
}
console.log(`AC ${required.length}개 모두 인수 테스트가 있다.`);
