import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const path = 'src/main.jsx';
const source = readFileSync(path, 'utf8');
const start = source.indexOf('function App(){');
if(start<0) throw new Error('Shared screen entry not found');
const mobile = readFileSync('src/mobile-app.jsx','utf8');
try {
  writeFileSync(path, source.slice(0,start).replace("useStored('sm.appearance','light')","useStored('sm.appearance','system')").replace('0.1.0 · PWA proof of concept','0.2.0 · Android testing edition') + '\n' + mobile);
  execFileSync(process.execPath, ['node_modules/vite/bin/vite.js', 'build', '--base=./'], {stdio:'inherit'});
} finally {
  writeFileSync(path, source);
}
