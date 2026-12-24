# Publishing a New Article — Houston Yogis

Articles are sequential numbered folders at the repo root, same pattern as
Cadenza Arthouse (minus the game-layer metadata, which doesn't apply here).

## 1. Folder structure

```
0001/
  index.html        ← the article
  thumb.jpg         ← card thumbnail (or thumb.png)
  images/           ← gallery photos (any .jpg/.png/.gif/.webp)
    photo1.jpg
    photo2.jpg
```

The homepage and the Journal read the story list from the site's own
`sitemap.xml`: **a story shows only once it is in `sitemap.xml`.** Add its
`<url>` line (`https://houstonyogis.net/NNNN/`) in the same push as the folder.

## 2. The `<head>` template (copy, paste, fill the `{{...}}`)

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="index, follow">

<title>{{TITLE}}</title>

<meta name="date" content="{{YYYY-MM-DD}}">
<meta name="description" content="{{ONE-OR-TWO SENTENCE SUMMARY}}">
<meta name="article-id" content="{{NNNN}}">

<link rel="canonical" href="https://houstonyogis.net/{{NNNN}}/">

<meta property="og:type" content="article">
<meta property="og:site_name" content="Houston Yogis">
<meta property="og:title" content="{{TITLE}}">
<meta property="og:description" content="{{SUMMARY}}">
<meta property="og:url" content="https://houstonyogis.net/{{NNNN}}/">
<meta property="og:image" content="https://houstonyogis.net/{{NNNN}}/thumb.jpg">
<meta property="article:published_time" content="{{YYYY-MM-DD}}T12:00:00-05:00">
<meta property="article:section" content="{{Community}}">
<meta name="cadenza:type-of-work" content="{{news}}">

<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{{TITLE}}">
<meta name="twitter:description" content="{{SUMMARY}}">
<meta name="twitter:image" content="https://houstonyogis.net/{{NNNN}}/thumb.jpg">

<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "NewsArticle",
  "headline": "{{TITLE}}",
  "description": "{{SUMMARY}}",
  "image": ["https://houstonyogis.net/{{NNNN}}/thumb.jpg"],
  "datePublished": "{{YYYY-MM-DD}}T12:00:00-05:00",
  "publisher": {
    "@type": "Organization",
    "name": "Houston Yogis"
  },
  "mainEntityOfPage": { "@type": "WebPage", "@id": "https://houstonyogis.net/{{NNNN}}/" }
}
</script>

<link rel="stylesheet" href="../style.css">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;1,9..144,500;1,9..144,600&family=Lora:ital,wght@0,400;0,600;1,400&family=Karla:wght@400;500;700&display=swap" rel="stylesheet">
</head>
```

The `<body>` is a masthead, the article, and the footer. Copy the masthead and
footer from `0001/index.html` (with the `../` paths); the article itself is
yours to lay out. `style.css` has no article-body classes (there is no
`.article-wrap` or `.article-body`), so an article that needs its own layout
ships its own stylesheet in its folder, as `0001/` does with `slides.css`, and
loads it after `../style.css`. `CadenzaFeed`'s `000X/index.html` is a read-only
reference for a prose-style article (copy, don't link to it); its classes are
not defined here.

Three things `0001/` settled. Put the wordmark in the masthead as a `<p>` so the
article's headline is the page's one `<h1>`. Keep any title free of double
quotes, because the homepage hero writes it into an `alt` attribute. And give
every image real alt text; a link that wraps an image must not carry an
`aria-label`, which would replace the image's description in what a screen
reader announces (name the link with visible or visually hidden text instead).

An article never plays a film and makes no request to YouTube, so it carries no
iframe. To point at a film, link to its title page on the Watch page,
`../media/#slug` (the slugs are in `media/streaming.json`), and let that page
play it. The masthead you copy from `0001/` already has the Watch link.

**[Amended 2026-11-15.]** Until this date the rule read "an article is a teaser
and never plays or embeds video." The owner's direction of 2026-11-14 changed
one part of it (in summary, not his exact words): short clips from his own
footage playing in the background of a feature and of a teacher's page, with
scenic, story-like scrolling. So a feature may now carry **scroll scenes**: silent six-second
loops of his own footage behind the headline and behind section headings. They
are scenery, not the film: no sound, no player, hosted on this site, and the
full film still lives on Watch. An article opts in with two lines and changes
none of its words; see "Build 5" in `CLAUDE.md` for how.

## 3. Field reference

| Tag | Required | Notes |
|-----|----------|-------|
| `title` | yes | The headline. |
| `date` | yes | `YYYY-MM-DD`. |
| `description` | yes | 1–2 sentences. Reused for OG/Twitter/JSON-LD. |
| `article-id` | yes | The 4-digit folder number, e.g. `0001`. |
| `article:section` | yes | Category: Community / Teachers / Events / etc. |
| `cadenza:type-of-work` | yes | What KIND of writing this is: `news` · `analysis` · `opinion` · `review` · `sponsored`. |

### Type of work is a different axis from section, and must not be minted from it

**`article:section` says where a piece sits. `cadenza:type-of-work` says what it IS.** A profile
of a teacher and an opinion piece about teaching can both be `Teachers`; only one of them is the
paper's opinion. CAS §12.6 requires the distinction and requires that it **not** be derived --
not from `section`, and not from `story_intent.purpose`. Both describe something else, and a
guess that happens to be right most of the time is the kind of error nobody catches.

So it is set by hand, per article, and `sponsored` is the value that makes the whole field worth
having: it is the one a reader is owed and the one an inference would never produce.

> Added on the owner's ruling, Attention Desk `article-type-of-work-field` (2026-08-22):
> *"Yes if adding the field is going to help us get things going go ahead and add the field and
> we can fill it in with the appropriate information."*

## 4. Pre-publish checklist

- [ ] Folder is the next sequential 4-digit number.
- [ ] `sitemap.xml` has the story's `<url>` line; without it the homepage and the Journal do not show the story.
- [ ] `article-id` matches the folder number.
- [ ] `cadenza:type-of-work` set deliberately -- and `sponsored` if it is.
- [ ] `thumb.jpg` (or `.png`) present; photos in `images/`.
- [ ] One `<h1>`; every image has alt text that describes it; any layout the article needs ships in its own folder.
