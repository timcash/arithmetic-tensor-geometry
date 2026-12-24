# Arithmetic Tensor Geometry

Interactive 3D concept slides and a local reader for the two December 2026 volumes. The original PDF and LaTeX files live in `public/books/`. The reader includes a searchable text index, chapter navigation, bookmarks, and a rotatable wireframe trefoil.

## Public site

[Open the tour](https://timcash.github.io/arithmetic-tensor-geometry/) or [browse the books](https://timcash.github.io/arithmetic-tensor-geometry/#/library). Each push to `main` runs the tests and builds the GitHub Pages site with `npm run build:pages`. The workflow publishes only `dist/`.

The [public tally](https://docs.google.com/spreadsheets/d/1MvwBBjxPvei4gVNY4z-5aGz48YDDkEVby_GZRner67o/edit) shows counts by module. The Pages build enables voting when the repository variable `VITE_VOTE_URL` points to the deployed Apps Script web app.

## Run locally

Use Node 24 and npm. Run `npm ci` after cloning, then `npm run dev`. Open http://127.0.0.1:5173/ and leave the tab open. Vite applies changes to the React components and CSS as you save them. The server listens only on this computer.

Press Ctrl+C in the terminal to stop the development server. Run `npm run dev` to start it again.

Run `npm test` to check section coverage, formulas, scene anchors and SQLite persistence. Run `npm run build` and then `npm run preview` for a local production preview with the same database. A static copy of `dist/` alone cannot save local votes.

## Concept slides

The tour follows 133 slides through 41 modules in 15 neighborhoods. At 1× each lesson has three seven-second steps, for 21 seconds total. The caption, equation, callout and 3D model focus on the same object. The map traces prerequisites, the neighborhood previews each branch and the module introduces its lessons. Each preview gets seven seconds plus travel time.

- Press M or click the map icon beside the timeline to [explore the map](https://timcash.github.io/arithmetic-tensor-geometry/#/explore). Drag to pan, scroll to zoom at the pointer, or pinch with two fingers. Horizontal scrolling and Shift+wheel pan. Use + and − to zoom and 0 to fit. Exploring keeps the map open.
- Pick a neighborhood, then a module name to zoom in and loop its lessons at 1×. Pick an individual station to start there. Try [Tensors](https://timcash.github.io/arithmetic-tensor-geometry/#/areas/tensors), [Coordinates](https://timcash.github.io/arithmetic-tensor-geometry/#/modules/tensors-coordinates) or [Tensor slices](https://timcash.github.io/arithmetic-tensor-geometry/#/slides/i-tensor-slices).
- Space or → advances and ← goes back. Drag the timeline to jump between lessons. Both stay inside the selected module. Use the speed button to change pace, Escape to return to the neighborhood or the × on the module name to continue the full tour.
- Drag a model to rotate it and double-click to reset the view. The tour pauses in a hidden tab.
- Press / or click Split module to request more detail. Click Undo vote to remove your vote. The same vote applies to every slide in that module.
- The [book library](http://127.0.0.1:5173/#/library) is available separately. It includes search, downloads and a link back to the tour.

## Module votes

Local Vite and preview servers use the module_votes table in `.data/concepts.sqlite`. The legacy lesson flags remain separate. GET `/api/module-votes` returns counts. Local votes never reach the public Sheet.

The hosted version uses the standalone Google Apps Script in `server/Code.gs`. Deploy the script as a web app running as the owner, allow anonymous access, then set the GitHub Actions repository variable `VITE_VOTE_URL` to its /exec URL and rerun Pages. The website opens the Google frame on a vote, checks the response and shows success only after confirmation. The frame accepts messages from https://timcash.github.io. Each request uses a short-lived, single-use ticket. Only a recognized module can update its numeric tally. The website cannot submit arbitrary cell values.

Each browser stores a random token per module. The script keeps the tokens in private script properties to make retries and undo safe. This is informal feedback. Clearing site data or using a second browser allows another vote. Watch Apps Script quotas as usage grows.

Review the largest nonzero counts first. Keep the short lessons intact and group them into smaller modules in `src/slides/groups.js`. Update the corresponding overview and module captions in `src/slides/introductions.js`. Keep the Sheet's neighborhood and module names synchronized with the syllabus and update the row bounds in the script and the totals if you add modules. Preserve existing vote totals when retiring a module.

## Authoring lessons

To add a lesson, edit `src/slides/lessons.js` and assign a unique ID. Each line has a section number, scene name, title, caption and three formula/label pairs. Add the matching ID, equation and three short explanations to `src/slides/cues.js`. In the equation, `[0]` inserts the first callout’s math and `[0:TeX]` marks a custom term for that same highlight. Use 1 and 2 for the other two highlights. Add three pin labels and an optional example calculation to `src/slides/examples.js`. The numerical examples illustrate the rules. The tensor scenes use the same entries 1 to 125 throughout slicing and flattening. Adjust the topic rows in `src/slides/groups.js` when adding slides. The geometry in `src/slides/geometry.js` supplies the corresponding 3D anchor points. The renderer in `src/slides/paint.js` uses Three.js transforms and a canvas with orthographic projection.

## Read and edit

- Search with Cmd+K or Ctrl+K. Search uses extracted text, so mathematical symbols and unusual typesetting may be imperfect.
- Turn pages with the arrow keys. Enter a printed page number, including Roman numerals, and press Return. Use the list icon to switch chapters or volumes.
- Reading position, bookmarks and theme are saved in this browser on this origin.
- Edit the home page in `src/App.jsx`, the interactive figure in `src/Figure.jsx`, the reader in `src/Reader.jsx`, and the dialogs in `src/Panel.jsx`. Styles are in `src/style.css`.

## Replace the edition

The books are local copies. Drive changes do not sync automatically. Replace the four files under `public/books/` with files of the same names. With Python and PyMuPDF installed, run `python3 scripts/index.py` to regenerate `src/books.json` and `public/search.json`. Alternatively run `uv run --with pymupdf scripts/index.py`. Reload the tab to clear cached search text.
