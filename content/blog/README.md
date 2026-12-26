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

## House format for posts

Every post follows the same order, modelled on a classic blog article layout. The article sits in one 780px reading column, lined up with the site's logo, with a narrow sidebar of plain lists lined up with the menu on the right on wide screens.

1. **Title.** Clear, and in the words people type into Google. Aim for 60 characters or fewer.
2. **Meta line.** Added by the build: author, date, first tag as the topic, reading time.
3. **Cover image.** Straight under the meta line. 1200 x 630 pixels works best. Set `coverImage` and `coverImageAlt`.
4. **Opening.** Two to four short paragraphs of one or two sentences each. Name the reader's problem and say what the post will give them. No heading before the opening.
5. **Body.** Three to six `##` sections with plain, descriptive headings. Use `###` under a section only when it needs smaller parts. Keep paragraphs short.
6. **Lists.** Numbered lists for steps. Bullet lists for tips, each starting with a bold lead phrase and a colon, for example `- **Pick one reader:** Write for a single person you can picture.`
7. **Visuals.** Every post needs visuals in the body, not only the cover. Add at least one diagram that shows how the idea works, plus a chart where the post has comparable numbers, and a short video where a trusted source explains the topic well. Draw diagrams and charts in the site's look (light sky background `#E1EAF6`, deep navy `#10233F` text, blue `#1D4ED8` lines and labels, sunshine yellow `#FFC83D` for one key highlight, Segoe UI or Selawik text), save them as WebP at 1560 pixels wide (twice the 780px column) in `dist/assets/blog/<slug>/`, and add each one right under the paragraph it explains:

   ```html
   <figure><img src="/assets/blog/<slug>/diagram.webp" alt="Say what the picture shows in a full sentence" width="1560" height="780" loading="lazy" decoding="async"><figcaption>One short line, with the source for any numbers.</figcaption></figure>
   ```

   Keep the whole `<figure>` on one block with no empty lines inside. Use only original diagrams, real screenshots, credited free stock photos or embedded videos; never a made up screenshot. For a YouTube video, use the click to load `<iframe srcdoc>` pattern from the claude-blog toolkit (`skills/blog/references/video-embeds.md`) with a `youtube-nocookie.com` link, so the page stays fast until the reader presses play.
8. **Links.** Link to a related post or case study inside the sentence where it helps the reader.
9. **Closing section.** A last `##` section that sums up the main point in a few lines and points to one next step or asks the reader one question.
10. **Questions (optional).** Three to five real questions, each as `<details><summary>Question?</summary><p>Answer.</p></details>`.

Colours follow the portfolio: lime section labels, a short lime line over each main heading, lime links, list markers and table headings. The build then adds one short "Written by" line with a small photo and a link back to all posts. The sidebar shows an "On this page" list for posts with three or more sections and a list of other posts; on phones the contents list folds above the article instead. Each fact appears once: the topic and date sit in the meta line, and the LinkedIn, GitHub and RSS links sit under the heading of the blog list.

Writing voice: natural and conversational, easy words a beginner understands, numbers and facts where they help, no dashes, no shortened words, no buzz words, and nothing that reads as selling or showing off.

## What the build adds

- A post page with canonical URL, Open Graph and Twitter tags, `BlogPosting` and `BreadcrumbList` JSON-LD, reading time and an "On this page" list when a post has three or more H2 sections.
- `/blog/` listing page with `Blog` JSON-LD, and an RSS feed at `/blog/feed.xml`.
- Public posts in `sitemap.xml` and `llms.txt`, and a Blog link in the main navigation.
- Nothing at all while there are no public posts, so the live site stays as it is.

Supported Markdown: headings, paragraphs, bold, italic, links, images, quotes, lists (nested too), tables, fenced code, horizontal rules, and raw HTML blocks such as `<figure>`, `<details>`, `<svg>` or `<iframe>`.
