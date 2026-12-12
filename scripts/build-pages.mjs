import {cp, readdir, readFile, rename, writeFile} from 'node:fs/promises';
import {join} from 'node:path';
const version=process.argv[2];
if (!/^[a-f0-9]{7,40}$/.test(version || '')) throw Error('Expected a Git commit SHA');
const destination='dist';
await cp('app',destination,{recursive:true});
const files=await readdir('app');
const names=files.filter(name=>/\.(mjs|css)$/.test(name));
const tagged=name=>name.replace(/\.(mjs|css)$/,'.'+version+'.$1');
for (const name of names) {
  const path=join(destination,name);
  let source=await readFile(path,'utf8');
  for(const asset of names) source=source.replaceAll(asset,tagged(asset));
  await writeFile(path,source);
  await rename(path,join(destination,tagged(name)));
}
for (const entry of ['index.html','v2/index.html']) {
  const path=join(destination,entry);
  let source=await readFile(path,'utf8');
  for(const asset of names) source=source.replaceAll(asset,tagged(asset));
  await writeFile(path,source);
}
