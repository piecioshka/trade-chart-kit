import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';

const failures = [];

const firstLine = readFileSync('dist/index.js', 'utf8').split('\n')[0];

if (firstLine !== '"use client";') {
  failures.push(
    `dist/index.js must start with "use client"; got: ${firstLine}`,
  );
}

// TypeScript consumers without `skipLibCheck` fail on a CSS import in a declaration (TS2882).
const declarations = readFileSync('dist/index.d.ts', 'utf8');

if (/^import\s+['"][^'"]+\.css['"]/m.test(declarations)) {
  failures.push('dist/index.d.ts must not import a .css file');
}

// Declarations may import only relative paths, peer dependencies and node: builtins,
// because consumers install the package without its devDependencies.
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const allowed = new Set(Object.keys(pkg.peerDependencies ?? {}));
// Matches `from "x"`, `import "x"` and the inline `import("x")` type form.
const importPattern = /(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g;

/** The package name of a bare specifier, `@scope/name` or `name`. */
function packageName(specifier) {
  const parts = specifier.split('/');
  return specifier.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0];
}

const isExternal = (specifier) =>
  !specifier.startsWith('.') && !specifier.startsWith('node:');

const declarationFiles = readdirSync('dist', { recursive: true }).filter(
  (entry) => entry.endsWith('.d.ts'),
);

for (const entry of declarationFiles) {
  const text = readFileSync(`dist/${entry}`, 'utf8');
  const specifiers = [...text.matchAll(importPattern)].map((m) => m[1]);
  for (const specifier of specifiers.filter(isExternal)) {
    if (!allowed.has(packageName(specifier))) {
      failures.push(
        `dist/${entry} imports "${specifier}", not a peer dependency`,
      );
    }
  }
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

console.log(
  'check:dist: dist/ is current, starts with "use client"; and its types import no CSS',
);
