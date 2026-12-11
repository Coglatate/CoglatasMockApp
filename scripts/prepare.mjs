import { prepareIcons } from "./product-icons.mjs";
// Keep upstream source out of this repository. Compile only the imports used by
// the product stories. A second build can reuse the pinned local checkout.
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const revision = '393669485fa9c90855882c250579aecb3c927219';
const origin = 'https://github.com/Coglatate/Coglatas.git';
const stamp = 'vendor/revision';
const run = (cwd, ...args) => execFileSync('git', ['-C',cwd,...args], {stdio:'inherit'});
if (!existsSync(stamp) || !existsSync('vendor/src/styles.scss') || readFileSync(stamp,'utf8').trim() !== revision) {
  if (existsSync('vendor') && !existsSync(stamp)) throw Error('Move unrecognized vendor/ before building');
  const tmp = mkdtempSync(join(tmpdir(),'coglatas-'));
  const staged = mkdtempSync('vendor-staging-');
  try {
    run(tmp,'init','-q','--object-format=sha1');
    run(tmp,'remote','add','origin',origin);
    run(tmp,'sparse-checkout','set','frontend/src');
    run(tmp,'fetch','--depth=1','--filter=blob:none','origin',revision);
    run(tmp,'checkout','--detach',revision);
    cpSync(join(tmp,'frontend/src'),join(staged,'src'),{recursive:true});
    cpSync(join(tmp,'LICENSE'),join(staged,'LICENSE'));
    writeFileSync(join(staged,'revision'),revision+'\n');
    if (existsSync(stamp)) rmSync('vendor',{recursive:true});
    renameSync(staged,'vendor');
  } finally {
    rmSync(tmp,{recursive:true,force:true});
    rmSync(staged,{recursive:true,force:true});
  }
}

const assets = '.storybook/public';
mkdirSync(assets,{recursive:true});
cpSync('assets/mark.svg', join(assets,'mark.svg'));
cpSync('vendor/LICENSE', join(assets,'COGLATAS-LICENSE.txt'));
execFileSync(process.execPath,['build.mjs',join(assets,'demo.html')],{stdio:'inherit'});
cpSync('node_modules/lucide-static/LICENSE', join(assets,'LUCIDE-LICENSE.txt'));
prepareIcons();
