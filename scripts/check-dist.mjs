import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { posix } from 'node:path';

const failures = [];

const firstLineOf = (file) => readFileSync(file, 'utf8').split('\n')[0];
const firstLine = firstLineOf('dist/index.js');

if (firstLine !== '"use client";') {
  failures.push(
    `dist/index.js must start with "use client"; got: ${firstLine}`,
  );
}

// The `trade-chart-kit/alerts` entry is for a host app without React: neither it nor any
// chunk it imports (transitively, by relative path) may mention React or import CSS.

// Matches `from "x"`, `import "x"` and the inline `import("x")` form.
const importPattern = /(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g;

/** Every file under dist/ that `entry` reaches through relative imports, `entry` included. */
function reachable(entry) {
  const seen = new Set();
  const queue = [entry];
  while (queue.length > 0) {
    const file = queue.shift();
    if (!seen.has(file)) {
      seen.add(file);
      const text = readFileSync(file, 'utf8');
      const relative = [...text.matchAll(importPattern)]
        .map((m) => m[1])
        .filter((specifier) => specifier.startsWith('.'));
      queue.push(
        ...relative.map((specifier) =>
          posix.join(posix.dirname(file), specifier),
        ),
      );
    }
  }
  return [...seen];
}

// The React-free entry needs no "use client"; a banner on it, or on a chunk it imports, means
// the rule in vite.config.ts no longer singles out the React entry.
for (const file of reachable('dist/alerts.js')) {
  const text = readFileSync(file, 'utf8');
  if (/^['"]use client['"]/.test(firstLineOf(file))) {
    failures.push(
      `${file} is reached from dist/alerts.js and has "use client"`,
    );
  }
  if (/react/i.test(text)) {
    failures.push(`${file} is reached from dist/alerts.js and mentions react`);
  }
  if (/\.css['"]/.test(text)) {
    failures.push(`${file} is reached from dist/alerts.js and imports CSS`);
  }
}

// TypeScript consumers without `skipLibCheck` fail on a CSS import in a declaration (TS2882).
for (const entry of ['dist/index.d.ts', 'dist/alerts.d.ts']) {
  const declarations = readFileSync(entry, 'utf8');
  if (/^import\s+['"][^'"]+\.css['"]/m.test(declarations)) {
    failures.push(`${entry} must not import a .css file`);
  }
}

// Declarations may import only relative paths, peer dependencies and node: builtins,
// because consumers install the package without its devDependencies.
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const allowed = new Set(Object.keys(pkg.peerDependencies ?? {}));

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
  'check:dist: dist/ is current, only dist/index.js starts with "use client";, its types import no CSS and dist/alerts.js reaches no React',
);
