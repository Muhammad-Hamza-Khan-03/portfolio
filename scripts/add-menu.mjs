// Adds the phone menu script to every page and fills in the service pages list.
import fs from 'node:fs';
import path from 'node:path';
import { services } from './services-data.mjs';

// Keep services of one group together, groups in the order they first appear.
const groupOrder = list => { const order = [...new Set(list.map(s => s.group))]; return [...list].sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group)); };
const file = 'dist/menu.js';
const js = fs.readFileSync(file, 'utf8');
fs.writeFileSync(file, js.replace('/*SERVICES*/[]', JSON.stringify(groupOrder(services).map(s => [s.slug, s.name, s.group]))));

const tag = '<script src="/menu.js" defer></script>';
let count = 0;
(function visit(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) { visit(p); continue; }
    if (!entry.name.endsWith('.html')) continue;
    const html = fs.readFileSync(p, 'utf8');
    if (html.includes(tag) || !html.includes('<header class="nav') || !html.includes('</body>')) continue;
    fs.writeFileSync(p, html.replace('</body>', tag + '</body>'));
    count++;
  }
})('dist');
console.log('Menu: added to ' + count + ' page(s).');
