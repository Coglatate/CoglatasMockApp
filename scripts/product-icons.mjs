// The Angular icon barrel ships every icon in a single FESM file. Generate
// only the static SVG attribute components used by the pinned product screens.
import { readFileSync, writeFileSync } from 'node:fs';

const names = ['archive', 'circle', 'circle-check', 'circle-x', 'download', 'eye', 'file',
  'folder-kanban', 'pause', 'play', 'triangle-alert'];

export function prepareIcons() {
  const components = names.map(name => {
    const symbol = ('lucide-' + name).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    const svg = readFileSync('node_modules/lucide-static/icons/'+name+'.svg', 'utf8');
    const body = svg.match(/<svg[^>]*>([\s\S]*?)<\/svg>/)[1].trim().replace(/<(\/?)(\w+)/g, '<$1svg:$2');
    const host = {
      viewBox:'0 0 24 24', width:'24', height:'24', fill:'none', stroke:'currentColor',
      'stroke-width':'2', 'stroke-linecap':'round', 'stroke-linejoin':'round'
    };
    const metadata = {selector: 'svg['+symbol+']', standalone:true, host, template:body};
    return '@Component('+JSON.stringify(metadata)+')\nexport class L'+symbol.slice(1)+' {}';
  });
  writeFileSync('vendor/product-icons.ts', "import {Component} from '@angular/core';\n"+components.join('\n')+'\n');
}
