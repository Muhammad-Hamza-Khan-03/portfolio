# Muhammad Hamza Khan Portfolio: Static HTML Site with SEO, JSON-LD and llms.txt, Deployed on Vercel

Source for [muhammadhamzakhan.vercel.app](https://muhammadhamzakhan.vercel.app/), the portfolio of Muhammad Hamza Khan, a Full-Stack AI Engineer in Lahore, Pakistan. It is a plain HTML and CSS site with no framework and no npm dependencies. Two small Node.js scripts run at build time to add structured data, a sitemap, `llms.txt` and canonical URLs, so the site is easy for search engines and AI assistants to read.

**Topics:** static site, HTML, CSS, Node.js build script, Vercel, technical SEO, answer engine optimization (AEO), JSON-LD, schema.org, Person schema, ProfilePage, FAQPage, Article, BreadcrumbList, sitemap.xml, robots.txt, llms.txt, Open Graph, canonical URLs, Google Search Console, developer portfolio.

## How the build works

```mermaid
flowchart LR
    SRC[dist/ HTML, CSS, assets<br/>edited by hand] --> D[scripts/portfolio-discovery.mjs]
    D -->|adds| J[JSON-LD: Person, ProfilePage,<br/>Article, FAQPage]
    D -->|writes| F[sitemap.xml, llms.txt,<br/>404.html, FAQ section]
    D --> B[scripts/build-blog.mjs]
    B -->|writes| BL[blog pages, feed.xml,<br/>sitemap and llms.txt entries]
    B --> O[scripts/configure-origin.mjs]
    O -->|rewrites URLs to SITE_URL in| C[all .html, .xml, .txt files]
    C --> V[Vercel serves dist/]
```

Vercel runs `node scripts/portfolio-discovery.mjs && node scripts/build-blog.mjs && node scripts/configure-origin.mjs` (see `vercel.json`). The scripts change files inside `dist/` during the build only; the committed HTML stays readable and editable.

What the build adds:

- **JSON-LD** on every page: a `Person` with skills (`knowsAbout`), employer and university; `ProfilePage` on the home page; `Article` on case studies; `FAQPage` where a page has a visible FAQ. Case-study pages already carry a `BreadcrumbList` in their HTML.
- **`llms.txt`**: a plain-text summary of the person, services and projects for AI crawlers.
- **`sitemap.xml`** with `lastmod` dates and a `404.html`.
- **One origin everywhere.** `configure-origin.mjs` replaces the default origin with `SITE_URL` in every HTML, XML and text file, so canonical tags, Open Graph URLs, `robots.txt` and the sitemap all match a custom domain.

## Pages

| Path | Content |
|---|---|
| `/` | Profile, services, projects, client FAQ, contact |
| `/projects/<name>/` | One case study per project, for example `/projects/nexusdrive/` and `/projects/elegance-shawls/` |
| `/blog/` and `/blog/<slug>/` | Blog posts built from `content/blog/*.md` (see `content/blog/README.md`). Built only when at least one post is public |

Project visuals are labelled as concept previews, not screenshots. Client case studies use generic titles to keep clients anonymous.

## Run locally

```bash
git clone https://github.com/Muhammad-Hamza-Khan-03/portfolio.git
cd portfolio
python3 -m http.server 8000 --directory dist
```

Open `http://localhost:8000`. To see the built version, run the two scripts first (Node.js 18 or later), then `git checkout dist` afterwards to undo the generated changes.

## Editing

| What | Where |
|---|---|
| Home page | `dist/index.html` |
| Styles | `dist/styles.css` |
| Case studies | `dist/projects/<project>/index.html` |
| Blog posts | `content/blog/<slug>.md` (Markdown with frontmatter; `draft: true` shows only on preview deployments) |
| Images | `dist/assets/` (blog images in `dist/assets/blog/<slug>/`) |
| Structured data, FAQ, llms.txt content | `scripts/portfolio-discovery.mjs` |

## Deploy

1. Import the repository at [vercel.com/new](https://vercel.com/new).
2. Keep the root directory as `./` and the framework preset as **Other**. `vercel.json` supplies the build command and the `dist` output directory. No dependencies or secrets are needed.
3. For a custom domain, set `SITE_URL=https://your-domain.example` in Vercel and redeploy.

Pushes to `main` deploy automatically once the GitHub integration is connected.

## Free call booking

The home page has a "Book a free call" dialog (`dist/booking.js`, markup at the end of `dist/index.html`). It opens from every "Book a free call" button and once per visit a few seconds after the page loads.

Requests go to the Vercel Function `api/book.js`, which emails them through [Resend](https://resend.com). Set these in Vercel, then redeploy:

| Variable | Value |
|---|---|
| `RESEND_API_KEY` | An API key from Resend |
| `BOOKING_TO_EMAIL` | The inbox that should receive requests |
| `BOOKING_FROM_EMAIL` | Optional. A sender on a domain verified in Resend. Without it, Resend's test sender is used, which only delivers to the Resend account's own email |

Until both required variables are set, the function answers 503 and the dialog opens the visitor's mail app with the request filled in, so nothing is lost.

## Notes for search visibility

Structured data helps only after pages are indexed. After deploying, submit `sitemap.xml` in Google Search Console and Bing Webmaster Tools (Bing's index also feeds several AI assistants), and link the site from your GitHub profile and repositories.

## Author

Muhammad Hamza Khan, Full-Stack AI Engineer, Lahore, Pakistan · [Portfolio](https://muhammadhamzakhan.vercel.app/) · [LinkedIn](https://www.linkedin.com/in/muhammadhamzakhan/) · [GitHub](https://github.com/Muhammad-Hamza-Khan-03)
