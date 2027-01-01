// Adds the Google Tag Manager container (GTM-MQPJ639H) to every page:
// the script at the top of <head>, and Google's noscript fallback right after <body>.
import fs from 'node:fs';
import path from 'node:path';

const id = 'GTM-MQPJ639H';
const head = '<script async src="https://www.googletagmanager.com/gtm.js?id=' + id + '"></script>' +
  '<script>window.dataLayer = window.dataLayer || [];' +
  'function gtag(){dataLayer.push(arguments);}' +
  "gtag('js', new Date());" +
  // Google's standard GTM install pushes this event, which fires "All Pages" triggers.
  "dataLayer.push({'gtm.start': new Date().getTime(), event: 'gtm.js'});</script>";
const body = '<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=' + id +
  '" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>';

let count = 0;
(function visit(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) { visit(p); continue; }
    if (!entry.name.endsWith('.html')) continue;
    let html = fs.readFileSync(p, 'utf8');
    if (html.includes('gtm.js?id=' + id) || !/<head[^>]*>/i.test(html)) continue;
    html = html.replace(/<head[^>]*>/i, (m) => m + head);
    html = html.replace(/<body[^>]*>/i, (m) => m + body);
    fs.writeFileSync(p, html);
    count++;
  }
})('dist');
console.log('Google Tag Manager: added to ' + count + ' page(s).');
