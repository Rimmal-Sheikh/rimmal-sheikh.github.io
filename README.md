# Rimmal Sheikh's portfolio

A watercolor kitchen you scroll through: a gallery wall, a recipe book and a telephone. Live at https://rimmal-sheikh.github.io.

Plain HTML, CSS and JavaScript. There is nothing to install or build. The artwork is drawn by the code in `src/`, so there are no illustration files.

## See it on your computer

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Change the words

Everything is in `src/content.js`: projects, recipe and contact details. The top of that file explains every field.

A copy of the same words sits near the top of `index.html`, inside `<noscript>`, for visitors without JavaScript. Change both. The checks below fail if a project title, link, ingredient or email address no longer matches.

### Edit a project

Find it in `src/content.js` and change the text between the quotes. Type an apostrophe as `\u2019`, because a plain `'` ends the text.

Empty fields are never shown. "Look a little closer" appears on a project once it has a story: any of `problem`, `design`, `process`, `decisions`, `challenges`, `results`, `limitations`, `learned` or `nextSteps`. Facts such as `myRole`, `team` and `technologies` sit beside the story.

### The label, the recipe and the résumé

In `src/content.js`, `tagline` is the label on the landing page and `about` is the recipe. The label finds its own clear spot on every screen; the checks fail if it ever covers something.

To add a résumé, put the PDF in `work/` and write its path in `resume.file`, such as `work/rimmal-sheikh-resume.pdf`. The envelope, the contents line and the contact link then appear by themselves. While `file` is empty, nothing mentions a résumé. The PDF will be public, so check it for anything private first.

The recipe book also has a contents page, at `https://rimmal-sheikh.github.io/#contents`. It lists every project automatically.

### Postcards

The postcards after the recipe come from `postcards` in `src/content.js`. Leave `place`, `when` or `with` empty and that line isn't shown. `picture` is `sensor`, `air`, `trees` or `medals`; the paintings are in `src/postcards.js`. The pile on the window sill is made from the same four paintings; `PILE` in that file says where each one leans, so a new `picture` needs a place there too. The same words are repeated near the top of `index.html` for visitors without JavaScript, so change both (the checks tell you if they differ). Each card has its own link, such as `https://rimmal-sheikh.github.io/#postcard-river`.

### Share a project

Each project has its own address: `https://rimmal-sheikh.github.io/#project-` followed by its `id`, such as `#project-balancing-on-rebar`.

### Add a project

1. Copy an existing project, from `{` to `}`, and paste it after a comma.
2. Give it a new `id`, such as `river-sensor`. Don't change an `id` once you have shared it.
3. Set `place`. The wall has five: `wall-1` to `wall-4`, and `shelf`. To feature the new project, move its place over from an old one and leave the old one's `place` empty. A project without a place has no frame, but Previous and Next still reach it.
4. Add it to the `<noscript>` part of `index.html`.

### Replace a picture

Put the file in `work/`, then set `image` to its path and `imageAlt` to a short description. About 900 pixels wide and under 250 KB is plenty. Keep the full-size original too. On a Mac:

```bash
sips -Z 900 -s format jpeg -s formatOptions 72 work/original.jpg --out work/preview.jpg
```

A project with no `image` shows its painting instead.

### Contact links and résumé

Contact links are at the bottom of `src/content.js`. There is no résumé on the site yet. When there is, replacing it will mean saving the new PDF over the old one with the same name.

## Check it

Needs Node 22 or newer and Google Chrome.

```bash
node --test tests/site.test.mjs tests/projects.test.mjs tests/personal.test.mjs tests/postcards.test.mjs
```

This covers content, project pages, keyboard use, small screens, sharing tags and the no-JavaScript version. It doesn't cover Safari, Firefox, real phones or screen readers.

To see whether a change altered the artwork, take pictures before and after:

```bash
node tests/shots.mjs take . reference/before
node tests/shots.mjs take . reference/after
node tests/shots.mjs compare reference/before reference/after
```

`node tests/speed.mjs` measures loading.

## Publish

GitHub Pages serves the `main` branch, so whatever reaches `main` goes live within a few minutes. Work on another branch. When you're done, update the version numbers in the file links, so visitors never get a mix of old and new files:

```bash
node tests/stamp.mjs
```

Run the checks, commit, then:

```bash
git switch main
git merge your-branch
git push
```

If the kitchen's look changes, replace `share-preview.jpg` (1200 x 630), the picture shown when someone shares the link.

## Where things are

| File | What it does |
|---|---|
| `src/content.js` | All the words and projects |
| `src/page.js` | Fills the page, project pages, paper panels |
| `src/walk.js` | Scroll stops, camera, recipe book, postcards, contact card |
| `src/postcards.js` | The pictures on the postcards |
| `src/main.js` | Animation and the Pause button |
| `src/scene.js`, `character.js`, `ornaments.js` | The kitchen, the baker, the frames and flowers |
| `src/ink.js`, `paint.js`, `motifs.js` | Pen, watercolor and shared shapes. A small change here alters every drawing |
