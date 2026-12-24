# Arithmetic Tensor Geometry

Interactive 3D concept slides and a local reader for the two December 2026 volumes. The original PDF and LaTeX files live in `public/books/`. The reader includes a searchable text index, chapter navigation, bookmarks, and a rotatable wireframe trefoil.

## Public site

[Open the tour](https://timcash.github.io/arithmetic-tensor-geometry/) or [browse the books](https://timcash.github.io/arithmetic-tensor-geometry/#/library). Each push to `main` runs the tests and builds the GitHub Pages site with `npm run build:pages`. The workflow publishes only `dist/`.

The [public tally](https://docs.google.com/spreadsheets/d/1MvwBBjxPvei4gVNY4z-5aGz48YDDkEVby_GZRner67o/edit) shows requests for more examples by concept.

## Run locally

Use Node 24 and npm. Run `npm ci` after cloning, then `npm run dev`. Open http://127.0.0.1:5173/ and leave the tab open. Vite applies changes to the React components and CSS as you save them. The server listens only on this computer.

Press Ctrl+C in the terminal to stop the development server. Run `npm run dev` to start it again.

Run `npm test` to check section coverage, formulas, scene anchors and SQLite persistence. Run `npm run build` and then `npm run preview` for a local production preview with the same database. A static copy of `dist/` alone cannot save local example requests.

## The concept graph

[Explore the map](https://timcash.github.io/arithmetic-tensor-geometry/#/explore) to browse without autoplay. There are 82 foundations and 133 book concepts in 26 neighborhoods. Counting is the starting point. The full tour follows a topological order, so each prerequisite comes before the concepts that use it.

1. The overview shows one dot per concept. Only neighborhoods have labels. Shared routes are bundled.
2. Choose a neighborhood to see its introduction and the names of major stops.
3. Zoom closer for individual concepts. Hover over a stop to trace its direct connections. Select it to open the lesson.
4. [All connections](https://timcash.github.io/arithmetic-tensor-geometry/#/links/i-a-graph-cut) shows every input and output. Select a neighbor to follow it, or a symbol definition to study its source. Long lists scroll independently.
5. [The animated lesson](https://timcash.github.io/arithmetic-tensor-geometry/#/slides/i-a-graph-cut) loops a single concept at 1×. Each of its three explanations lasts seven seconds. Select a prerequisite on the left or a subsequent concept on the right. The + more button returns to the complete lists.

Drag to pan, scroll or pinch to zoom, and use Shift+wheel to pan horizontally. The five dots in the toolbar select a zoom level. Press + or − to move one level, M or 0 for the map, and Escape to step back. Drag the 3D model to rotate it. Double-click the model to reset it.

Space or → advances and ← goes back. Select play to continue the full tour. The timeline shows the three steps when looping and the whole curriculum during the tour. The clock pauses in a hidden tab. Old module bookmarks resolve to their named concept or the first concept on the former route.

## Requests for more examples

Select More examples or press / on a lesson. Select Requested or press / again to undo. Each browser stores a separate random token per concept for retries and undo. These are informal counts. Clearing site data or using another browser permits another request.

Local previews store requests in the example_requests table in .data/concepts.sqlite. GET /api/example-requests lists the counts. Local previews never post to Google. The public app uses server/Code.gs and the VITE_EXAMPLES_URL GitHub Actions variable. The Google frame checks the website origin and passes a one-time ticket. The script validates the concept ID against column D of Examples and updates only its count in column C. Tokens are held in private script properties. The Votes sheet preserves historical split votes separately.

## Authoring concepts

- Add an introductory concept to src/slides/foundations.js, or add a book lesson to src/slides/lessons.js with the stable ID, section, scene, title, description and three symbol and caption pairs. For a book lesson also enter the equation and three explanations in src/slides/cues.js and the pin values in src/slides/examples.js. The equation marker [0] inserts the first callout and [0:TeX] supplies a custom term. Use 1 and 2 for the other highlights.
- Give every concept except counting explicit direct prerequisites. List these in the foundation row or in src/slides/paths.js for book lessons. Add a neighborhood in src/slides/groups.js with a description in src/slides/introductions.js and coordinates in both layouts. Outputs are always computed from inputs.
- Explain each new symbol where it first appears. Register operators in src/slides/notation.js with the concept that teaches them. Review the prose, pin meanings and examples for implicit prerequisites. Tests check registered notation and graph order. They cannot infer the intended meaning of every variable or phrase.
- Add the matching neighborhood, concept title, zero count and stable ID to a new row in the public Examples tab. Keep existing IDs and totals intact.
- Run npm test and npm run build:pages. Check all five zoom levels at phone and desktop sizes before publishing.

## Read and edit

- Search with Cmd+K or Ctrl+K. Search uses extracted text, so mathematical symbols and unusual typesetting may be imperfect.
- Turn pages with the arrow keys. Enter a printed page number, including Roman numerals, and press Return. Use the list icon to switch chapters or volumes.
- Reading position, bookmarks and theme are saved in this browser on this origin.
- Edit the home page in `src/App.jsx`, the interactive figure in `src/Figure.jsx`, the reader in `src/Reader.jsx`, and the dialogs in `src/Panel.jsx`. Styles are in `src/style.css`.

## Replace the edition

The books are local copies. Drive changes do not sync automatically. Replace the four files under `public/books/` with files of the same names. With Python and PyMuPDF installed, run `python3 scripts/index.py` to regenerate `src/books.json` and `public/search.json`. Alternatively run `uv run --with pymupdf scripts/index.py`. Reload the tab to clear cached search text.
