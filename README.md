# Arithmetic Tensor Geometry

Interactive 3D concept slides and a local reader for the two December 2026 volumes. The original PDF and LaTeX files live in `public/books/`. The reader includes a searchable text index, chapter navigation, bookmarks, and a rotatable wireframe trefoil.

## Public site

[Open the tour](https://timcash.github.io/arithmetic-tensor-geometry/) or [browse the books](https://timcash.github.io/arithmetic-tensor-geometry/#/library). Each push to `main` runs the tests and builds the GitHub Pages site with `npm run build:pages`. The workflow publishes only `dist/`.

On GitHub Pages, split flags stay in the visitor’s browser. They are separate from the local server’s SQLite database.

## Run locally

Use Node 24 and npm. Run `npm ci` after cloning, then `npm run dev`. Open http://127.0.0.1:5173/ and leave the tab open. Vite applies changes to the React components and CSS as you save them. The server listens only on this computer.

Press Ctrl+C in the terminal to stop the development server. Run `npm run dev` to start it again.

Run `npm test` to check section coverage, formulas, scene anchors and SQLite persistence. Run `npm run build` and then `npm run preview` for a local production preview with the same database. A static copy of `dist/` alone cannot save flags.

## Concept slides

The tour loops through 133 slides across 119 numbered sections. Each slide lasts nine seconds. Every three seconds the caption changes and the equation, callout and model highlight the same object. The rest of the scene stays grayscale. Related slides blend within 36 topics of three to five slides. Between topics, a 5.1-second transition shows the curriculum as a subway map. It uses eight major areas, a transfer marker for each topic and one stop for each slide. Its branches illustrate a suggested learning order. The jump back to the first slide is part of playback only.

- Space or → advances. Press again during the map to skip the transition. Use ← to go back.
- Drag the timeline to jump to a slide. During the overview, select a stop to open it.
- Drag a model to rotate it and double-click to reset the view. The tour pauses in a hidden tab.
- Press / or click Split concept to flag the current slide. Click Flagged to undo.
- The [book library](http://127.0.0.1:5173/#/library) is available separately. It includes search, downloads and a link back to the tour.

The local server stores one record per flagged concept in `.data/concepts.sqlite`. Flags are shared by tabs using this server and excluded from Git. Read them at `GET /api/splits`. Use `PUT /api/splits/<id>` to flag a slide or `DELETE /api/splits/<id>` to undo.

To subdivide a concept, edit `src/slides/lessons.js`. Keep the original ID for the first part, assign unique IDs to new parts, and clear the flag after review. Each line has a section number, scene name, title, caption and three formula/label pairs. Add the matching ID, equation and three short explanations to `src/slides/cues.js`. In the equation, `[0]` inserts the first callout’s math and `[0:TeX]` marks a custom term for that same highlight. Use 1 and 2 for the other two highlights. Add three pin labels and an optional example calculation to `src/slides/examples.js`. The numerical examples illustrate the rules. The tensor scenes use the same entries 1 to 125 throughout slicing and flattening. Adjust the topic rows in `src/slides/groups.js` when adding slides. The geometry in `src/slides/geometry.js` supplies the corresponding 3D anchor points. The renderer in `src/slides/paint.js` uses Three.js transforms and a canvas with orthographic projection.

## Read and edit

- Search with Cmd+K or Ctrl+K. Search uses extracted text, so mathematical symbols and unusual typesetting may be imperfect.
- Turn pages with the arrow keys. Enter a printed page number, including Roman numerals, and press Return. Use the list icon to switch chapters or volumes.
- Reading position, bookmarks and theme are saved in this browser on this origin.
- Edit the home page in `src/App.jsx`, the interactive figure in `src/Figure.jsx`, the reader in `src/Reader.jsx`, and the dialogs in `src/Panel.jsx`. Styles are in `src/style.css`.

## Replace the edition

The books are local copies. Drive changes do not sync automatically. Replace the four files under `public/books/` with files of the same names. With Python and PyMuPDF installed, run `python3 scripts/index.py` to regenerate `src/books.json` and `public/search.json`. Alternatively run `uv run --with pymupdf scripts/index.py`. Reload the tab to clear cached search text.
