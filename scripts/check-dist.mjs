import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const failures = [];

const firstLine = readFileSync('dist/index.js', 'utf8').split('\n')[0];

if (firstLine !== '"use client";') {
  failures.push(
    `dist/index.js must start with "use client"; got: ${firstLine}`,
  );
}

// `ci` rebuilds before this check, so any change or untracked file in dist/
// means the committed copy is stale.
const status = execFileSync('git', ['status', '--porcelain', '--', 'dist'], {
  encoding: 'utf8',
}).trim();

if (status !== '') {
  failures.push(`dist/ differs from the committed copy:\n${status}`);
}

for (const failure of failures) {
  console.error(`check:dist: ${failure}`);
}

if (failures.length > 0) {
  process.exit(1);
}

console.log('check:dist: dist/ is current and starts with "use client";');
