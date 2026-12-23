# Blog posts

Each post is one Markdown file in this folder. `scripts/build-blog.mjs` turns them into pages at `/blog/<slug>/` during the Vercel build. This README is not built.

## Add a post

1. Create `content/blog/<slug>.md`, where the slug is lowercase words joined by hyphens, for example `rag-evaluation-basics.md`.
2. Start it with frontmatter (the same keys the claude-blog toolkit writes):

```yaml
---
title: "How to Test a RAG App Before Launch"
description: "One or two sentences that match what the page says. Used for search results and link previews."
date: "2026-12-24"
lastUpdated: "2026-12-24"
author: "Muhammad Hamza Khan"
tags: ["rag", "llm evaluation"]
coverImage: "/assets/blog/rag-evaluation-basics/hero.webp"
coverImageAlt: "Describe the image in one sentence"
draft: true
---
```

3. Write the post in Markdown below it. A first line `# Title` is dropped because the page already shows the title.
4. Put images in `dist/assets/blog/<slug>/` and link them as `/assets/blog/<slug>/name.webp`.
5. Keep `draft: true` while you review it on a preview deployment. Remove it (or set `draft: false`) to publish on the next production deploy.

Required keys: `title`, `description`, `date`. Optional: `lastUpdated`, `author`, `tags`, `slug`, `coverImage`, `coverImageAlt` (or `og_image_alt`), `lang`, `draft`.

## What the build adds

- A post page with canonical URL, Open Graph and Twitter tags, `BlogPosting` and `BreadcrumbList` JSON-LD, reading time and an "On this page" list when a post has three or more H2 sections.
- `/blog/` listing page with `Blog` JSON-LD, and an RSS feed at `/blog/feed.xml`.
- Public posts in `sitemap.xml` and `llms.txt`, and a Blog link in the main navigation.
- Nothing at all while there are no public posts, so the live site stays as it is.

Supported Markdown: headings, paragraphs, bold, italic, links, images, quotes, lists (nested too), tables, fenced code, horizontal rules, and raw HTML blocks such as `<figure>`, `<details>`, `<svg>` or `<iframe>`.
