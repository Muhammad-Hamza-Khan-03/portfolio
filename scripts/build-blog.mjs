// Builds the blog from content/blog/*.md into dist/blog/.
// Runs on Vercel after portfolio-discovery.mjs and before configure-origin.mjs.
// No dependencies: Node 18 or later only.
//
// Each post is a Markdown file with frontmatter (the same keys the claude-blog
// toolkit writes): title, description, date, lastUpdated, author, tags, slug,
// coverImage, coverImageAlt (or og_image_alt), draft.
// A post with draft: true is built only on preview deployments, never on production.
import fs from 'node:fs';
import path from 'node:path';

const origin = 'https://muhammadhamzakhan.vercel.app';
const home = origin + '/';
const who = 'Muhammad Hamza Khan';
const personId = home + '#person';
const srcDir = 'content/blog';
const outDir = 'dist/blog';
const isProduction = process.env.VERCEL_ENV === 'production';

const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const schema = o => '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', ...o }).replaceAll('<', '\\u003c') + '</script>';
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const niceDate = d => { const [y, m, day] = d.split('-').map(Number); return day + ' ' + months[m - 1] + ' ' + y; };
const slugify = s => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '').replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-').replace(/-+/g, '-');

// ---------- frontmatter ----------
function parseFrontmatter(text, file) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) throw Error(file + ': missing frontmatter block');
  const data = {};
  for (const line of m[1].split(/\r?\n/)) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const kv = line.match(/^([A-Za-z_][\w-]*)\s*:\s*(.*)$/);
    if (!kv) throw Error(file + ': cannot read frontmatter line: ' + line);
    let [, key, value] = kv;
    value = value.trim();
    if (value.startsWith('[')) {
      try { data[key] = JSON.parse(value.replace(/'/g, '"')); }
      catch { data[key] = value.slice(1, -1).split(',').map(v => v.trim().replace(/^["']|["']$/g, '')).filter(Boolean); }
    } else if (value === 'true' || value === 'false') data[key] = value === 'true';
    else data[key] = value.replace(/^"(.*)"$/, '$1').replace(/^'(.*)'$/, '$1');
  }
  return { data, body: text.slice(m[0].length) };
}

// ---------- markdown ----------
function inline(text) {
  const codes = [];
  let s = text.replace(/`([^`]+)`/g, (_, c) => { codes.push('<code>' + esc(c) + '</code>'); return '\u0000' + (codes.length - 1) + '\u0000'; });
  // escape everything that is not an inline HTML tag
  s = s.split(/(<\/?[a-zA-Z][^<>]*>)/).map((part, i) => i % 2 ? part : part.replaceAll('&', '&amp;').replace(/&amp;(#?\w+;)/g, '&$1').replaceAll('<', '&lt;').replaceAll('>', '&gt;')).join('');
  s = s.replace(/!\[([^\]]*)\]\(\s*([^\s)]+)(?:\s+"([^"]*)")?\s*\)/g, (_, alt, src, title) => '<img src="' + esc(src) + '" alt="' + esc(alt) + '"' + (title ? ' title="' + esc(title) + '"' : '') + ' loading="lazy" decoding="async">');
  s = s.replace(/\[([^\]]+)\]\(\s*([^\s)]+)(?:\s+"([^"]*)")?\s*\)/g, (_, label, href, title) => {
    const external = /^https?:\/\//.test(href) && !href.startsWith(origin);
    return '<a href="' + esc(href) + '"' + (title ? ' title="' + esc(title) + '"' : '') + (external ? ' rel="noopener"' : '') + '>' + label + '</a>';
  });
  s = s.replace(/&lt;(https?:\/\/[^\s&]+)&gt;/g, '<a href="$1" rel="noopener">$1</a>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/__([^_]+)__/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>').replace(/(^|[\s(])_([^_\s][^_]*)_(?=[\s.,;:!?)]|$)/g, '$1<em>$2</em>');
  s = s.replace(/~~([^~]+)~~/g, '<del>$1</del>');
  s = s.replace(/ {2,}\n/g, '<br>\n');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => codes[i]);
}

const blockTag = /^<\/?(address|article|aside|blockquote|details|dialog|div|dl|fieldset|figcaption|figure|footer|form|h[1-6]|header|hr|iframe|noscript|ol|p|picture|pre|section|svg|table|ul|video|audio|!--)[\s>/]/i;
const listItem = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;

function blocks(lines, ctx) {
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    let m;
    if ((m = line.match(/^(\s*)(```+|~~~+)\s*([\w+-]*)/))) {
      const fence = m[2]; const lang = m[3]; const code = []; i++;
      while (i < lines.length && !lines[i].trim().startsWith(fence)) code.push(lines[i++]);
      i++;
      out.push('<div class="code-block"><div class="code-head"><span>' + esc(lang || 'code') + '</span><button type="button" class="code-copy" hidden>Copy</button></div><pre><code' + (lang ? ' class="language-' + esc(lang) + '"' : '') + '>' + esc(code.join('\n')) + '</code></pre></div>');
      continue;
    }
    if ((m = line.match(/^(#{1,6})\s+(.*?)\s*#*\s*$/))) {
      const level = Math.max(2, m[1].length); // the page title is the only h1
      const html = inline(m[2]);
      let id = slugify(m[2]) || 'section'; let n = 2;
      while (ctx.ids.has(id)) id = slugify(m[2]) + '-' + n++;
      ctx.ids.add(id);
      if (level === 2) ctx.toc.push({ id, html });
      out.push('<h' + level + ' id="' + id + '">' + html + (level <= 3 ? '<a class="heading-anchor" href="#' + id + '" aria-label="Link to this section">#</a>' : '') + '</h' + level + '>');
      i++; continue;
    }
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) { out.push('<hr>'); i++; continue; }
    if (/^\s*>/.test(line)) {
      const inner = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) inner.push(lines[i++].replace(/^\s*>\s?/, ''));
      out.push('<blockquote>' + blocks(inner, ctx) + '</blockquote>');
      continue;
    }
    if (/^\s*\|.*\|\s*$/.test(line) && i + 1 < lines.length && /^\s*\|?\s*:?-{2,}/.test(lines[i + 1])) {
      const cells = r => r.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
      const head = cells(line);
      const align = cells(lines[i + 1]).map(c => c.startsWith(':') && c.endsWith(':') ? 'center' : c.endsWith(':') ? 'right' : '');
      i += 2;
      const rows = [];
      while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) rows.push(cells(lines[i++]));
      const td = (tag, c, k) => '<' + tag + (tag === 'th' ? ' scope="col"' : '') + (align[k] ? ' style="text-align:' + align[k] + '"' : '') + '>' + inline(c) + '</' + tag + '>';
      out.push('<div class="table-wrap"><table><thead><tr>' + head.map((c, k) => td('th', c, k)).join('') + '</tr></thead><tbody>' + rows.map(r => '<tr>' + r.map((c, k) => td('td', c, k)).join('') + '</tr>').join('') + '</tbody></table></div>');
      continue;
    }
    if (blockTag.test(line.trim())) {
      const raw = [];
      while (i < lines.length && lines[i].trim()) raw.push(lines[i++]);
      out.push(raw.join('\n'));
      continue;
    }
    if ((m = line.match(listItem))) {
      const baseIndent = m[1].length;
      const ordered = /\d/.test(m[2]);
      const items = [];
      while (i < lines.length) {
        const l = lines[i];
        const im = l.match(listItem);
        if (im && im[1].length === baseIndent && /\d/.test(im[2]) === ordered) { items.push([im[3]]); i++; continue; }
        if (!l.trim()) {
          const next = lines[i + 1];
          if (next && (next.match(/^(\s*)/)[1].length > baseIndent || (next.match(listItem) && next.match(listItem)[1].length === baseIndent))) { items[items.length - 1].push(''); i++; continue; }
          break;
        }
        if (l.match(/^(\s*)/)[1].length > baseIndent) { items[items.length - 1].push(l.slice(Math.min(l.match(/^(\s*)/)[1].length, baseIndent + 4))); i++; continue; }
        if (!im && !blockTag.test(l.trim()) && !/^#{1,6}\s/.test(l)) { items[items.length - 1].push(l.trim()); i++; continue; }
        break;
      }
      const start = ordered ? parseInt(m[2], 10) : 1;
      const render = item => {
        const nested = item.findIndex((l, k) => k > 0 && (listItem.test(l) || !l.trim()));
        if (nested === -1) return inline(item.join('\n'));
        return inline(item.slice(0, nested).join('\n')) + blocks(item.slice(nested), ctx);
      };
      out.push((ordered ? '<ol' + (start !== 1 ? ' start="' + start + '"' : '') + '>' : '<ul>') + items.map(it => '<li>' + render(it) + '</li>').join('') + (ordered ? '</ol>' : '</ul>'));
      continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,6})\s/.test(lines[i]) && !/^\s*>/.test(lines[i]) && !/^\s*(```|~~~)/.test(lines[i]) && !(para.length && listItem.test(lines[i])) && !blockTag.test(lines[i].trim())) para.push(lines[i++]);
    if (!para.length) { out.push(inline(lines[i++])); continue; }
    const html = inline(para.join('\n'));
    const lone = html.match(/^<img [^>]*alt="([^"]*)"[^>]*>$/);
    out.push(lone ? '<figure>' + html + (lone[1] ? '<figcaption>' + lone[1] + '</figcaption>' : '') + '</figure>' : '<p>' + html + '</p>');
  }
  return out.join('\n');
}

function renderMarkdown(md, title) {
  let lines = md.replace(/\r\n/g, '\n').split('\n');
  // the toolkit's drafts start with "# Title"; the page already shows it
  const first = lines.findIndex(l => l.trim());
  if (first !== -1 && /^#\s+/.test(lines[first])) lines = lines.slice(first + 1);
  const ctx = { ids: new Set(), toc: [] };
  return { html: blocks(lines, ctx), toc: ctx.toc };
}

// ---------- page chrome ----------
const built = fs.existsSync('dist/index.html') ? fs.readFileSync('dist/index.html', 'utf8') : '';
const fonts = built.match(/<link rel="preconnect"[\s\S]*?(?=<link rel="stylesheet" href="\/styles\.css">)/)?.[0] || '';
const analytics = built.match(/<script>window\.va=[\s\S]*?<\/script><script defer src="\/_vercel\/insights\/script\.js"><\/script>/)?.[0] || '';
const header = '<a class="skip" href="#main">Skip to content</a><header class="nav wrap"><a class="brand" href="/#top" aria-label="Muhammad Hamza Khan, home"><span class="brandmark">h<span>.</span></span><span>MUHAMMAD HAMZA KHAN</span></a><nav aria-label="Main navigation"><a href="/#projects">Work</a><a href="/#experience">Experience</a><a href="/#about">About</a><a href="/blog/" aria-current="page">Blog</a><a class="nav-contact" href="/#contact">Let’s talk <span aria-hidden="true">↗</span></a></nav></header>';
const footer = '<footer class="wrap"><a class="brand" href="/#top">MUHAMMAD HAMZA KHAN<span class="accent">.</span></a><p>Full-Stack AI Engineer · Lahore, Pakistan</p><a href="#top">Back to top ↑</a></footer>';
const avatar = '/assets/hamza-khan-headshot.webp';
const authorRole = 'Full-Stack AI Engineer, Lahore';
const authorBio = 'I build Python backends, AI integrations and workflow automation, and I write down what I learn along the way.';
const linkedIn = 'https://www.linkedin.com/in/muhammadhamzakhan/';
const github = 'https://github.com/Muhammad-Hamza-Khan-03';

function head({ title, description, url, image, imageAlt, type, robots, extra = '' }) {
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#101312">'
    + '<title>' + esc(title) + '</title><meta name="description" content="' + esc(description) + '"><link rel="icon" type="image/svg+xml" href="/favicon.svg">'
    + fonts + '<link rel="stylesheet" href="/styles.css"><link rel="canonical" href="' + url + '"><meta name="robots" content="' + robots + '">'
    + '<link rel="alternate" type="application/rss+xml" title="' + esc(who) + ' blog" href="' + home + 'blog/feed.xml">'
    + '<meta property="og:type" content="' + type + '"><meta property="og:site_name" content="' + esc(who) + '"><meta property="og:title" content="' + esc(title) + '"><meta property="og:description" content="' + esc(description) + '"><meta property="og:url" content="' + url + '"><meta property="og:image" content="' + esc(image) + '"><meta property="og:image:alt" content="' + esc(imageAlt) + '">'
    + '<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="' + esc(title) + '"><meta name="twitter:description" content="' + esc(description) + '"><meta name="twitter:image" content="' + esc(image) + '">'
    + extra + analytics + '</head>';
}

const css = '\n' + fs.readFileSync(new URL('./blog.css', import.meta.url), 'utf8');
const js = fs.readFileSync(new URL('./blog.js', import.meta.url), 'utf8');

// ---------- read posts ----------
const files = fs.existsSync(srcDir) ? fs.readdirSync(srcDir).filter(f => f.endsWith('.md') && !f.startsWith('_') && f.toLowerCase() !== 'readme.md') : [];
const posts = [];
for (const file of files) {
  const { data, body } = parseFrontmatter(fs.readFileSync(path.join(srcDir, file), 'utf8'), file);
  for (const key of ['title', 'description', 'date']) if (!data[key]) throw Error(file + ': frontmatter needs ' + key);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date)) throw Error(file + ': date must be YYYY-MM-DD');
  if (data.lastUpdated && !/^\d{4}-\d{2}-\d{2}$/.test(data.lastUpdated)) throw Error(file + ': lastUpdated must be YYYY-MM-DD');
  const slug = data.slug || file.replace(/\.md$/, '');
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) throw Error(file + ': slug must be lowercase words joined by hyphens');
  if (data.draft && isProduction) continue;
  const { html, toc } = renderMarkdown(body, data.title);
  const words = body.replace(/<[^>]+>/g, ' ').replace(/[#*_>`|\-\[\]()!]/g, ' ').split(/\s+/).filter(Boolean).length;
  const tags = Array.isArray(data.tags) ? data.tags : data.tags ? [data.tags] : [];
  posts.push({ ...data, slug, html, toc, tags, words, minutes: Math.max(1, Math.round(words / 200)), updated: data.lastUpdated || data.date, url: home + 'blog/' + slug + '/' });
}
if (new Set(posts.map(p => p.slug)).size !== posts.length) throw Error('Two posts share one slug');
posts.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));

if (!posts.length) {
  console.log('Blog: no posts to publish' + (isProduction ? ' (drafts are skipped on production)' : '') + '; nothing built.');
  process.exit(0);
}

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'blog.js'), js);
const absolute = src => !src ? '' : /^https?:\/\//.test(src) ? src : home + src.replace(/^\//, '');
const blogUrl = home + 'blog/';
const breadcrumb = items => ({ '@type': 'BreadcrumbList', itemListElement: items.map(([name, item], k) => ({ '@type': 'ListItem', position: k + 1, name, item })) });
const dateLine = p => '<time datetime="' + p.date + '">' + niceDate(p.date) + '</time>';
const draftBadge = p => p.draft ? '<span class="post-draft">Draft</span>' : '';
const topic = p => p.tags[0] ? esc(p.tags[0]) : 'Article';

// one post card, used on the listing page and under each post
const card = (p, level = 'h2') => '<article class="post-card">'
  + (p.coverImage ? '<div class="post-card-media"><img src="' + esc(p.coverImage) + '" alt="" loading="lazy" decoding="async"></div>' : '')
  + '<div class="post-card-body"><div class="post-card-top"><span class="badge">' + topic(p) + '</span>' + draftBadge(p) + '<span class="post-card-date">' + dateLine(p) + '</span></div>'
  + '<' + level + '><a class="post-card-link" href="/blog/' + p.slug + '/">' + esc(p.title) + '</a></' + level + '>'
  + '<p>' + esc(p.description) + '</p>'
  + '<div class="post-card-foot"><span>' + p.minutes + ' min read</span><span class="post-card-cta" aria-hidden="true">Read post <i>↗</i></span></div></div></article>';

posts.forEach((p, k) => {
  const image = absolute(p.coverImage || p.ogImage) || home + 'assets/portfolio-share.png';
  const imageAlt = p.coverImageAlt || p.og_image_alt || p.title;
  const graph = { '@graph': [
    { '@type': 'BlogPosting', '@id': p.url + '#article', mainEntityOfPage: p.url, headline: p.title, description: p.description, image, datePublished: p.date, dateModified: p.updated, wordCount: p.words, inLanguage: p.lang || 'en', keywords: p.tags.join(', ') || undefined, author: { '@type': 'Person', '@id': personId, name: p.author || who, url: home }, publisher: { '@id': personId }, isPartOf: { '@id': blogUrl + '#blog' } },
    breadcrumb([['Portfolio', home], ['Blog', blogUrl], [p.title, p.url]])
  ] };
  const others = posts.filter(o => o !== p);
  const related = others.filter(o => o.tags.some(t => p.tags.includes(t))).concat(others.filter(o => !o.tags.some(t => p.tags.includes(t)))).slice(0, 2);
  const hasToc = p.toc.length >= 3;
  const tocItems = p.toc.map(t => '<li><a href="#' + t.id + '">' + t.html.replace(/<a [^>]*>|<\/a>/g, '') + '</a></li>').join('');
  const page = head({ title: p.title + ' | Hamza Khan', description: p.description, url: p.url, image, imageAlt, type: 'article', robots: p.draft ? 'noindex,nofollow' : 'index,follow',
    extra: '<meta property="article:published_time" content="' + p.date + '"><meta property="article:modified_time" content="' + p.updated + '">' + p.tags.map(t => '<meta property="article:tag" content="' + esc(t) + '">').join('') + schema(graph) })
    + '<body class="blog-page"><div class="read-progress" aria-hidden="true"><span></span></div>' + header
    + '<main id="main" class="wrap post-main"><article class="post">'
    + '<header class="post-hero"><nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/">Portfolio</a></li><li><a href="/blog/">Blog</a></li></ol></nav>'
    + '<p class="eyebrow"><span class="line"></span>' + topic(p).toUpperCase() + draftBadge(p) + '</p>'
    + '<h1>' + esc(p.title) + '</h1><p class="post-summary">' + esc(p.description) + '</p>'
    + '<div class="post-meta"><img class="post-avatar" src="' + avatar + '" alt="" width="46" height="46"><div class="post-author"><strong>' + esc(p.author || who) + '</strong><span>' + authorRole + '</span></div>'
    + '<ul class="post-facts"><li>' + dateLine(p) + '</li>' + (p.updated !== p.date ? '<li>Updated <time datetime="' + p.updated + '">' + niceDate(p.updated) + '</time></li>' : '') + '<li>' + p.minutes + ' min read</li></ul></div></header>'
    + (p.coverImage ? '<figure class="post-cover"><img src="' + esc(p.coverImage) + '" alt="' + esc(imageAlt) + '" decoding="async" fetchpriority="high"></figure>' : '')
    + '<div class="post-layout' + (hasToc ? '' : ' no-toc') + '">'
    + (hasToc ? '<aside class="post-aside"><details class="post-toc" open><summary>On this page</summary><ol>' + tocItems + '</ol></details></aside>' : '')
    + '<div class="post-content"><div class="post-body">' + p.html + '</div>'
    + '<footer class="post-end">'
    + (p.tags.length ? '<ul class="post-tags" aria-label="Topics">' + p.tags.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' : '')
    + '<div class="author-card"><img src="' + avatar + '" alt="" width="64" height="64" loading="lazy"><div><p class="author-label">Written by</p><p class="author-name">' + esc(p.author || who) + '</p><p class="author-bio">' + esc(authorBio) + '</p>'
    + '<p class="author-links"><a href="/">Portfolio</a><a href="' + linkedIn + '" rel="noopener">LinkedIn ↗</a><a href="' + github + '" rel="noopener">GitHub ↗</a></p></div></div>'
    + '</footer></div></div></article>'
    + (related.length ? '<section class="more-posts" aria-labelledby="more-heading"><div class="more-posts-head"><h2 id="more-heading">Keep reading</h2><a href="/blog/">All posts <span aria-hidden="true">→</span></a></div><div class="post-grid">' + related.map(o => card(o, 'h3')).join('') + '</div></section>'
      : '<div class="post-next"><a href="/blog/">← All posts</a><a href="/#contact">Get in touch <span aria-hidden="true">↗</span></a></div>')
    + '</main>' + footer + '<script src="/blog/blog.js" defer></script></body></html>';
  fs.mkdirSync(path.join(outDir, p.slug), { recursive: true });
  fs.writeFileSync(path.join(outDir, p.slug, 'index.html'), page);
});

// listing page
const listDesc = 'Practical notes by ' + who + ', a Full-Stack AI Engineer in Lahore, on Python backends, LLM apps, RAG, AI agents, evaluation and automation.';
const lede = 'Plain guides on Python backends, LLM apps, RAG, AI agents and automation, written from real project work.';
const allTags = [...new Set(posts.flatMap(p => p.tags))];
const [lead, ...rest] = posts;
const feature = '<article class="post-feature' + (lead.coverImage ? ' has-media' : '') + '">'
  + '<div class="post-feature-body"><div class="post-card-top"><span class="feature-label">Latest</span><span class="badge">' + topic(lead) + '</span>' + draftBadge(lead) + '</div>'
  + '<h2><a class="post-card-link" href="/blog/' + lead.slug + '/">' + esc(lead.title) + '</a></h2><p>' + esc(lead.description) + '</p>'
  + '<div class="post-card-foot"><span>' + dateLine(lead) + ' · ' + lead.minutes + ' min read</span><span class="post-card-cta" aria-hidden="true">Read post <i>↗</i></span></div></div>'
  + (lead.coverImage ? '<div class="post-feature-media"><img src="' + esc(lead.coverImage) + '" alt="" decoding="async"></div>' : '')
  + '</article>';
const listing = head({ title: 'Blog | ' + who, description: listDesc, url: blogUrl, image: home + 'assets/portfolio-share.png', imageAlt: who + ' blog', type: 'website', robots: posts.every(p => p.draft) ? 'noindex,nofollow' : 'index,follow',
  extra: schema({ '@graph': [
    { '@type': 'Blog', '@id': blogUrl + '#blog', url: blogUrl, name: who + ' blog', description: listDesc, author: { '@id': personId }, publisher: { '@id': personId }, blogPost: posts.filter(p => !p.draft).map(p => ({ '@type': 'BlogPosting', '@id': p.url + '#article', headline: p.title, url: p.url, datePublished: p.date, dateModified: p.updated })) },
    breadcrumb([['Portfolio', home], ['Blog', blogUrl]])
  ] }) })
  + '<body class="blog-page">' + header + '<main id="main" class="wrap blog-main">'
  + '<section class="blog-hero"><p class="eyebrow"><span class="line"></span>BLOG</p><div class="blog-hero-row"><h1>Notes on building with <span>AI</span></h1>'
  + '<div class="blog-hero-side"><p>' + esc(lede) + '</p><a class="rss-link" href="/blog/feed.xml">RSS feed <span aria-hidden="true">↗</span></a></div></div>'
  + (allTags.length > 1 ? '<ul class="topic-list" aria-label="Topics">' + allTags.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>' : '')
  + '</section>'
  + feature
  + (rest.length ? '<div class="group-title blog-group"><h2 class="blog-group-title">More posts</h2><span>' + rest.length + (rest.length === 1 ? ' POST' : ' POSTS') + '</span></div><div class="post-grid">' + rest.map(p => card(p)).join('') + '</div>' : '')
  + '</main>' + footer + '</body></html>';
fs.writeFileSync(path.join(outDir, 'index.html'), listing);

// public posts only from here on
const live = posts.filter(p => !p.draft);
const rfc = d => new Date(d + 'T00:00:00Z').toUTCString();
fs.writeFileSync(path.join(outDir, 'feed.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>' + esc(who) + ' blog</title><link>' + blogUrl + '</link><description>' + esc(listDesc) + '</description><language>en</language><atom:link href="' + blogUrl + 'feed.xml" rel="self" type="application/rss+xml"/>'
  + live.map(p => '<item><title>' + esc(p.title) + '</title><link>' + p.url + '</link><guid isPermaLink="true">' + p.url + '</guid><pubDate>' + rfc(p.date) + '</pubDate><description>' + esc(p.description) + '</description>' + p.tags.map(t => '<category>' + esc(t) + '</category>').join('') + '</item>').join('') + '</channel></rss>\n');

if (live.length && fs.existsSync('dist/sitemap.xml')) {
  const sm = fs.readFileSync('dist/sitemap.xml', 'utf8');
  const entries = [['blog/', live.map(p => p.updated).sort().at(-1)], ...live.map(p => ['blog/' + p.slug + '/', p.updated])].map(([u, d]) => '  <url><loc>' + home + u + '</loc><lastmod>' + d + '</lastmod></url>').join('\n');
  fs.writeFileSync('dist/sitemap.xml', sm.replace('</urlset>', entries + '\n</urlset>'));
}
if (live.length && fs.existsSync('dist/llms.txt')) {
  const txt = fs.readFileSync('dist/llms.txt', 'utf8');
  const section = '## Blog\n\n' + live.map(p => '- [' + p.title + '](' + p.url + '): ' + p.description).join('\n') + '\n\n';
  fs.writeFileSync('dist/llms.txt', txt.includes('## Profiles') ? txt.replace('## Profiles', section + '## Profiles') : txt + '\n' + section);
}

// Blog link in the main navigation of every other page, and blog styles
const navLink = '<a href="/blog/">Blog</a>';
(function visit(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) { if (file !== outDir) visit(file); continue; }
    if (!entry.name.endsWith('.html')) continue;
    const text = fs.readFileSync(file, 'utf8');
    if (text.includes(navLink)) continue;
    const next = text.replace(/(<nav aria-label="Main navigation">[\s\S]*?<a href="\/?#about">About<\/a>)/, '$1' + navLink);
    if (next !== text) fs.writeFileSync(file, next);
  }
})('dist');
const styles = fs.readFileSync('dist/styles.css', 'utf8');
if (!styles.includes('/* blog: ')) fs.writeFileSync('dist/styles.css', styles + css);

console.log('Blog: built ' + posts.length + ' post(s), ' + live.length + ' public' + (posts.length > live.length ? ', ' + (posts.length - live.length) + ' draft(s) for preview' : '') + '.');
