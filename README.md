# Arithmetic Tensor Geometry

Interactive 3D concept slides and a local reader for the two December 2026 volumes. The original PDF and LaTeX files live in `public/books/`. The reader includes a searchable text index, chapter navigation, bookmarks, and a rotatable wireframe trefoil.

## Public site

[Learn conformal maps](https://timcash.github.io/arithmetic-tensor-geometry/#/conformal), [play the full tour](https://timcash.github.io/arithmetic-tensor-geometry/#/tour) or [browse the books](https://timcash.github.io/arithmetic-tensor-geometry/#/library). Each push to `main` runs the tests and builds the GitHub Pages site with `npm run build:pages`. The workflow publishes only `dist/`.

The [public tally](https://docs.google.com/spreadsheets/d/1MvwBBjxPvei4gVNY4z-5aGz48YDDkEVby_GZRner67o/edit) shows requests for more examples by concept.

## Run locally

Use Node 24 and npm. Run `npm ci` after cloning, then `npm run dev`. Open http://127.0.0.1:5173/ and leave the tab open. Vite applies changes to the React components and CSS as you save them. The server listens only on this computer.

Press Ctrl+C in the terminal to stop the development server. Run `npm run dev` to start it again.

Run `npm test` to check section coverage, formulas, scene anchors and SQLite persistence. Run `npm run build` and then `npm run preview` for a local production preview with the same database. A static copy of `dist/` alone cannot save local example requests.

## Transformations

[Play six transformations](https://timcash.github.io/arithmetic-tensor-geometry/#/transformations). Drag in a drawing to change the example. Explore a circle as an equation, the effect of a shear on a cube, a tensor slice as a matrix and the relationship between probability density, cumulative area and slope. Open [probability to calculus](https://timcash.github.io/arithmetic-tensor-geometry/#/slides/accumulation) to loop that lesson by itself.

At the closest zoom every slide shows an input on the left and an output on the right. The arrow names the operation. It can also describe a test, a measurement or a change in representation. The rules in `src/slides/flows.js` are separate from the prerequisite links between lessons.

## Category theory

[Play the twelve lessons](https://timcash.github.io/arithmetic-tensor-geometry/#/category-theory) or select Category theory at the center of the cluster or sphere view. The center represents a common language for composition. Prerequisites still run from basic concepts to advanced ones in the subway layout.

Follow the moving dots through functions, paths, comparisons and matrices. Select the first object to change its input where available. In the [commuting square](https://timcash.github.io/arithmetic-tensor-geometry/#/slides/commuting-square), check that adding one then doubling gives the same result as doubling then adding two. The last two lessons use ordered pairs to introduce functors and natural transformations.

## Conformal geometry

The home page starts a nine-concept guide. Drag P on the original grid and watch the corresponding point on the curved grid. Read the angle between the tangents. The dashed circles show the same test wheel before and after the local linear transformation. Compare the [unequal stretch](https://timcash.github.io/arithmetic-tensor-geometry/#/slides/stretch-test) and the [exception at zero](https://timcash.github.io/arithmetic-tensor-geometry/#/slides/critical-zero). The last scene lifts a plane onto a unit sphere.

The guide starts with the target idea, then visits its prerequisites and examples. Use the bottom arrows or Space and the arrow keys to navigate. Use the minimap to leave the guide.

## The concept graph

[Explore the map](https://timcash.github.io/arithmetic-tensor-geometry/#/explore) to browse without autoplay. The 242 concepts include 82 foundations, 133 book concepts, nine lessons in conformal geometry, twelve in category theory and six transformations. The 29 neighborhoods share 607 directed links. Counting is the starting point. The full tour follows a topological order, so each prerequisite comes before the concepts that use it.

Choose Clusters for six families on two rings. A seeded force simulation arranges each neighborhood once. Curves share control points at common neighborhoods and families, then separate as you zoom in. Blue paths lead into the focused concept and teal paths lead out. The [sphere](https://timcash.github.io/arithmetic-tensor-geometry/#/globe) projects the same clusters onto the visible southern cap using inverse stereographic projection. The flat screen view foreshortens angles near the rim. The [subway](https://timcash.github.io/arithmetic-tensor-geometry/#/subway) keeps prerequisite order from left to right on wide screens.

1. The overview shows one dot per concept with larger labels for groups. Shared routes are bundled.
2. Choose a neighborhood to see its introduction and the names of major stops.
3. Zoom closer for individual concepts. Hover over a stop to trace its direct connections. Select it to open the lesson.
4. [All connections](https://timcash.github.io/arithmetic-tensor-geometry/#/links/i-a-graph-cut) shows every input and output. Select a neighbor to follow it, or a symbol definition to study its source. Long lists scroll independently.
5. [The animated lesson](https://timcash.github.io/arithmetic-tensor-geometry/#/slides/i-a-graph-cut) loops a single concept at 1×. Each of its three explanations lasts seven seconds. The top-right minimap marks your location. Select it or press M to return to the map view you came from. Press Escape for prerequisites, outputs and notation.

Drag to pan, scroll or pinch to zoom, and use Shift+wheel to pan horizontally. The five dots in the toolbar select a zoom level. Press + or − to move one level, M or 0 for the map, and Escape to step back. Drag the 3D model to rotate it. Double-click the model to reset it.

Space or → advances and ← goes back. Start the full tour with Play on the map. Use the slide controls to pause, resume or change speed. The timeline shows the three steps when looping and the whole curriculum during the tour. The clock pauses in a hidden tab. Old module bookmarks resolve to their named concept or the first concept on the former route.

## Requests for more examples

Select More examples or press / on a lesson. Select Requested or press / again to undo. Each browser stores a separate random token per concept for retries and undo. These are informal counts. Clearing site data or using another browser permits another request.

Local previews store requests in the example_requests table in .data/concepts.sqlite. GET /api/example-requests lists the counts. Local previews never post to Google. The public app uses server/Code.gs and the VITE_EXAMPLES_URL GitHub Actions variable. The Google frame checks the website origin and passes a one-time ticket. The script validates the concept ID against column D of Examples and updates only its count in column C. Tokens are held in private script properties. The Votes sheet preserves historical split votes separately.

## Authoring concepts

- Add an introductory concept to src/slides/foundations.js, or add a book lesson to src/slides/lessons.js with the stable ID, section, scene, title, description and three symbol and caption pairs. For a book lesson also enter the equation and three explanations in src/slides/cues.js and the pin values in src/slides/examples.js. The equation marker [0] inserts the first callout and [0:TeX] supplies a custom term. Use 1 and 2 for the other highlights.
- Give every concept except counting explicit direct prerequisites. List these in the foundation row or in src/slides/paths.js for book lessons. Add a neighborhood in src/slides/groups.js with a description in src/slides/introductions.js and coordinates in src/slides/curriculum.js for narrow screens. Assign it to a family in src/slides/clusters.js. Outputs are always computed from inputs.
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
