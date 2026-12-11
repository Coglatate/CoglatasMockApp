// Dependency-free portable edition. Source files remain independently editable.
import {readFile, writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {dirname, resolve} from 'node:path';

const root = dirname(fileURLToPath(import.meta.url));
const output = resolve(process.argv[2] || 'CoglatasMockApp.html');
const text = path => readFile(resolve(root,path),'utf8');
const embedded = async (path,type) =>
  'data:' + type + ';base64,' + (await readFile(resolve(root,path))).toString('base64');
const [source, logo, cover, license] = await Promise.all([
  text('index.html'), embedded('assets/mark.svg','image/svg+xml'),
  embedded('assets/covers.webp','image/webp'), text('assets/LUCIDE-LICENSE.txt')
]);
const refs = [...source.matchAll(/<script src="([^"]+)"><\/script>|<link rel="stylesheet" href="([^"]+)">/g)];
const modules = await Promise.all(refs.map(([,js,css])=>text(js || css)));
let html = source;
for(const [i,[tag,js]] of refs.entries()){
  const content=modules[i];
  if(/<\/(script|style)>/i.test(content)) throw Error('Unexpected closing tag in '+tag);
  html=html.replace(tag,()=>js?'<script>\n'+content+'\n</script>':'<style>\n'+content+'\n</style>');
}
html=html.replaceAll('assets/mark.svg',logo).replaceAll('assets/covers.webp',cover);
html=html.replace('</head>',()=>'<script type="text/plain" id="lucide-license">'+license+'</script>\n</head>');
if (/<script src=|<link rel="stylesheet"|(?:src|href)="assets\/|url\(assets\//.test(html)) {
  throw Error('Standalone page still refers to local assets');
}
await writeFile(output,html);
console.log(output);
