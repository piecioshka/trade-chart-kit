import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const bump = process.argv[2];

if (bump === undefined) {
  console.error('Usage: npm run release -- <patch|minor|major|x.y.z>');
  process.exit(1);
}

const run = (command, args) =>
  execFileSync(command, args, { stdio: 'inherit' });

const dirty = execFileSync('git', ['status', '--porcelain'], {
  encoding: 'utf8',
}).trim();

if (dirty !== '') {
  console.error(`release: the working tree is not clean:\n${dirty}`);
  process.exit(1);
}

run('npm', ['run', 'ci']);
run('npm', ['version', bump, '--no-git-tag-version']);
run('npm', ['run', 'build']);

const { version } = JSON.parse(readFileSync('package.json', 'utf8'));

run('git', ['add', 'package.json', 'package-lock.json', 'dist']);
run('git', ['commit', '-m', `chore(release): v${version}`]);
run('git', ['tag', '-a', `v${version}`, '-m', `v${version}`]);

console.log(
  `release: tagged v${version}. Push with: git push origin main --follow-tags`,
);
