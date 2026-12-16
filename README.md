# Justin Ahn — personal site

Plain static HTML: no build step. To preview, double-click `Preview site.command` in the
Website folder (one level up from here): it serves this folder at http://localhost:8000 and opens
it in your browser. A page double-clicked in Finder opens as a file instead, and then browsers
block the Apple Podcasts players and the Instagram posts, and PDFs open in the browser's own viewer.

| File | What it holds |
|---|---|
| `index.html` | About: bio and interests |
| `research.html` | Current projects, SIEPR research presentations, conference presentations |
| `writing.html` | Published, then unpublished work grouped by topic |
| `podcasts.html` | Bad Liberals and Between the Headlines: Apple Podcasts players, with Apple and Spotify links |
| `events.html` | Instagram gallery: official embeds in equal-size tiles, three per row on desktop and two on phones |
| `assets/style.css` | All styling; colors are tokens at the top |
| `viewer.html`, `assets/viewer.js` | Shows a PDF inside the site (PDF.js), so links never download |
| `assets/site.js` | Abstract / excerpt toggles; draws Instagram embeds at a fixed width and scales them to their tiles |
| `assets/portrait.jpg`, `portrait-mobile.jpg` | About-page photo, and the tighter crop shown on phones |
| `papers/`, `slides/` | PDFs linked from the pages |
| `resume.pdf` | Resume, linked under LinkedIn in the sidebar |
| `congressional-speeches/` | The congressional speech data story: a static copy of the Claude artifact "Issue realignment in Congress" (its page wrapped in a full HTML document, plus its data files and `pex/` passages). Linked from the nav and from the partisanship entry in `research.html`; it does not change when the artifact does, so copy the artifact's files in again to refresh it |
| `sitemap.xml`, `robots.txt` | Tell search engines which pages exist; list any new page in `sitemap.xml` |
| `favicon.ico`, `assets/icon-192.png`, `assets/apple-touch-icon.png`, `assets/favicon.svg` | The blue JA icon: in Google results, browser tabs and phone home screens |

The nav and footer are repeated in each page, so change all five when you edit them. The photo,
name and links sidebar is only in `index.html`.
`index.html` also carries a block of structured data (`<script type="application/ld+json">`) that tells
Google who the site is about. If you add a public profile (Google Scholar, GitHub, a Stanford page),
add its URL to the `sameAs` list there.
Substack and Stanford Daily are nav tabs that link straight out to those sites; Congressional speeches opens the data story in a new tab the same way.

**Every time you edit the site, update the "Last updated" date.** It is in the footer of all five
pages (`Last updated December 2026`). Set it to the current month and year in every page before you
publish. From this folder, this does all five at once (change the month and year first):

```bash
sed -i '' -E 's/Last updated [A-Z][a-z]+ [0-9]{4}/Last updated January 2027/' *.html
```

**After editing `assets/style.css`, `site.js` or `viewer.js`, change their version tags.** Pages link
them as `assets/style.css?v=…`. Browsers keep a copy of these files for up to 10 minutes and
sometimes longer, so a new `v=` value makes them load the edited file right away. From this folder,
this gives all of them a fresh tag:

```bash
v=$(date +%s); sed -i '' -E "s/((style\.css|site\.js|viewer\.js)\?v=)[0-9a-z]+/\1$v/g" *.html
```

**Update the resume:** replace `resume.pdf` (keep the name).

**Change the photo:** replace `assets/portrait.jpg` (3:4) and `assets/portrait-mobile.jpg` (3:4, cropped closer: head to crossed arms).

**Add a paper:** copy an `<article class="entry">` block into the right topic group in `writing.html`,
and give it a new `id` (plus a matching `aria-controls` / `abs-…` id). Link its PDF as
`viewer.html?file=papers/NAME.pdf&amp;title=Title%20of%20the%20paper` so it opens in the page.
Label the button "abstract" only for an abstract you wrote; otherwise quote the work and label it "excerpt".

**Add slides from PowerPoint:** export the deck to PDF first (File → Export → PDF) and put it in `slides/`.

**Add a podcast:** copy a `<section class="podcast">` block in `podcasts.html`, then change the show's
name, its Apple Podcasts URL (the player is the same URL on `embed.podcasts.apple.com`) and its Spotify URL.

**Add a gallery post:** copy a `<div class="ig-tile">` line in `events.html` (newest first) and change both
Instagram URLs in it. Every tile is the same size: the post's header plus a 4:5 picture, so a taller post
is trimmed at the bottom and a wider one ends in white space.

**Publish:** the site is hosted on GitHub Pages from the repository
`justinchristopherahn-stack/justinchristopherahn-stack.github.io` (this folder is its git checkout).
After a change, update the "Last updated" date (above), then commit and push to `main`
(`git add -A && git commit -m "…" && git push`); the live site updates within a minute or two.
