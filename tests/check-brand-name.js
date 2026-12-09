// BusinessRight identity regression check. Keep the old name out of repository content.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const oldBrand = new RegExp(['strike', '[\\s_-]?', 'right'].join(''), 'i');
const oldDomain = ['strike', 'right.app'].join('');
const ignoredDirs = new Set(['.git', 'node_modules', 'results', 'coverage']);
const textExt = new Set(['.md','.html','.js','.json','.jsonc','.css','.svg','.txt','.xml','.yml','.yaml']);
const failures = [];
function scan(dir) {
  for (const entry of fs.readdirSync(dir, {withFileTypes:true})) {
    if (entry.isDirectory()) { if(!ignoredDirs.has(entry.name)) scan(path.join(dir,entry.name)); continue; }
    const file=path.join(dir,entry.name),rel=path.relative(root,file);
    if (!textExt.has(path.extname(file))) continue;
    const content=fs.readFileSync(file,'utf8');
    if(oldBrand.test(content)||content.toLowerCase().includes(oldDomain)) failures.push(rel);
  }
}
scan(root);
if(failures.length){console.error('Legacy brand references:',failures.join(', '));process.exitCode=1;}
else console.log('BusinessRight brand check passed.');
