import { readFile, readdir, writeFile } from 'node:fs/promises';

const root = new URL('../app/',import.meta.url);
const read = relative => readFile(new URL(relative,root),'utf8');
const modules = ['methods.mjs','shoot.mjs','workshop.mjs','campaign.mjs','catalog.mjs','direction.mjs','engine.mjs','quick.mjs','storage.mjs','telegram.mjs','studio.mjs'];
const parts = await Promise.all(modules.map(read));
const sources = parts.map(text => text.replace(/^import .*;\n/gm,'').replace(/^export /gm,''));
const images = await readdir(new URL('assets/',root));
const inlineImages = {};
for (const file of images) {
  if (!file.endsWith('.webp')) continue;
  const bytes = await readFile(new URL('assets/'+file,root));
  inlineImages[file.replace('.webp','')] = 'data:image/webp;base64,'+bytes.toString('base64');
}
const logo = 'data:image/svg+xml;base64,'+Buffer.from(await read('assets/mark.svg')).toString('base64');
const code = sources.join('\n')
  .replace("const imagePath = name => 'assets/'+name+'.webp';","const imagePath = name => ("+JSON.stringify(inlineImages)+")[name];")
  .replaceAll('assets/mark.svg',logo);
const css = await read('studio.css');
const html = (await read('index.html'))
  .replace('assets/mark.svg',logo)
  .replace('<link rel="stylesheet" href="studio.css">',()=>'<style>\n'+css+'\n</style>')
  .replace(/^<script .*?<\/script>\n/gm,'')
  .replace('</body>',()=>'<script>\n'+code+'\n</script>\n</body>');
await writeFile(process.argv[2] || 'AI-Creative-Studio.html',html,'utf8');
