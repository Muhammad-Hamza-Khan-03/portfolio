// Adds the HeroIQ search bar to the <head> of every page, just before </head>.
import fs from 'node:fs';
import path from 'node:path';

const tag = '<script src="https://wl-test.loomandlure.com/heroiq-embed.js" data-key="ad0fb03e5b76c8257b3c7de32a187589c5ada790e71b215615e2a1c7a55d7ab7" data-api="https://wl-test.loomandlure.com" async></script>';
let count = 0;
(function visit(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) { visit(p); continue; }
    if (!entry.name.endsWith('.html')) continue;
    const html = fs.readFileSync(p, 'utf8');
    if (html.includes('heroiq-embed.js') || !html.includes('</head>')) continue;
    fs.writeFileSync(p, html.replace('</head>', tag + '</head>'));
    count++;
  }
})('dist');
console.log('HeroIQ search bar: added to ' + count + ' page(s).');
