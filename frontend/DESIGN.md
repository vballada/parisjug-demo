# How a page looks

The design is already in `src/styles.css`: a page composes these classes and adds almost no CSS. Never set
a colour, a font or a shadow in a component: `var(--…)` tokens only. No UI library, no animation on page content.

| Class | For |
| --- | --- |
| `.page-head` | the top of **every** page: `h1` and one sentence; it brings the Paris JUG bird and the sparkling Eiffel Tower |
| `.cards` > `.card` | a list of items |
| `.qr` | a QR code image, white and large enough for the back of the room |
| `.split` | two blocks side by side (a photo and a result); one alone fills the row |
| `.photo` | a photo |
| `.card.night` + `.big-number` | the one result to remember, a figure or a duration |
| `.facts` | label / value pairs (`dl`) |
| `.notice` | an empty or failed state |

## Skeleton of a content page

```html
<header class="page-head">
  <h1>Title</h1>
  <p>One sentence: what the reader gets here.</p>
</header>

<ul class="cards">
  <li class="card">
    <h2><a href="…">Label</a></h2>
    <img class="qr" src="…" alt="QR code of …" />
  </li>
</ul>

<div class="split">
  <img class="photo" src="…" alt="…" />
  <section class="card night">
    <h2>Result</h2>
    <p class="big-number">12 min 04 s</p>
    <dl class="facts"><dt>Label</dt><dd>Value</dd></dl>
  </section>
</div>
```

A block without data is left out, wrapper included. The most important figure is the `.big-number`, not a
row of the `.facts`.

Leave the shell alone (`app.html` apart from the sidebar entry, `banner/`, `reveal/`, `paris-night/`): a 404 page reloads by itself
once a new build is served, and `reveal/` plays the scene over the new page.

Sidebar entry: copy the Home link in `src/app/app.html`, with an icon of `public/icons.svg` (`link` is there).

## Look at it

With the app running, take the page as projected and as on a phone, with a sample photo and receipt:

```bash
node e2e/look.mjs /my-page '/v1/my-things=[{"label":"…"}]'   # E2E_BASE_URL, default http://localhost:8080
```

It fails when the page has no `.page-head`, so no bird. Open the two images it prints. Fix once what is broken: text cut or overlapping, an empty gap, a block
without style, a QR code too small. Then move on.
