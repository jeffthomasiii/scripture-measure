import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const path = 'src/main.jsx';
const source = readFileSync(path, 'utf8');
try {
  writeFileSync(path, source.replace("if ('serviceWorker' in navigator) {", "if (false && 'serviceWorker' in navigator) {"));
  execFileSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--base=./'], {stdio:'inherit'});
} finally {
  writeFileSync(path, source);
}
