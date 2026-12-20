import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const mobile=readFileSync('src/mobile-app.jsx','utf8');
const css=readFileSync('src/mobile.css','utf8');
const shared=readFileSync('src/styles.css','utf8');
const main=readFileSync('src/main.jsx','utf8');
assert.equal((mobile.match(/<select\b/g)||[]).length,1,'All native selects must use the same wrapper');
assert.equal((mobile.match(/<NativeSelect\b/g)||[]).length,6);
assert.match(mobile,/ChevronDown className="native-select-chevron" size=\{19\}/);
assert.match(css,/\.native-select-wrap select,[\s\S]*?background-image:none/);
assert.match(css,/\.native-select-chevron\{[^}]*pointer-events:none[^}]*height:19px;width:19px/);
assert.match(css,/\[data-theme=dark\] \.native-brand-logo\{[^}]*background:transparent[^}]*filter:brightness\(0\) invert\(92%\)/);
assert.match(css,/\.native-shell \.category-control span\{display:inline/);
assert.match(mobile,/media\.addEventListener\('change',apply\)/);
assert.match(shared,/background-size:5px 5px,5px 5px;\s*background-repeat:no-repeat/);
assert.match(main,/displayPair\(m\)\.US!==displayPair\(m\)\.Metric/);
function luminance(hex){
 const c=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
 return c[0]*.2126+c[1]*.7152+c[2]*.0722;
}
const contrast=(a,b)=>{const [lo,hi]=[luminance(a),luminance(b)].sort((x,y)=>x-y);return (hi+.05)/(lo+.05)};
const palettes=[...css.matchAll(/\.native-shell\{color-scheme:(light|dark);([^}]+)\}/g)];
assert.equal(palettes.length,2);
for(const [,theme,body] of palettes){
 const p=Object.fromEntries([...body.matchAll(/--([\w-]+):(#[0-9a-f]{6})/g)].map(x=>[x[1],x[2]]));
 for(const [fg,bg] of [['control-text','control-bg'],['control-muted','control-bg'],['selected-text','selected-bg']]){
  const ratio=contrast(p[fg],p[bg]);
  assert.ok(ratio>=4.5, theme+' '+fg+' contrast '+ratio);
  console.log(theme,fg,ratio.toFixed(2));
 }
}
console.log('Theme structural and palette checks passed');
