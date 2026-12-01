# Architecture Notes — `tspvis` (TSP Visualizer & DAA Algorithm Lab Baseline)

> Generated in **Phase 0** after exploring the repository (`d:\SEM-5\DAA\tspvis`).
> Stack: Gatsby `^2.32.12`, React `^16.13.1`, Redux `^4.0.5`, Redux-Thunk `^2.3.0`, Reselect `^4.0.0`, Material-UI v4 (`@material-ui/core` `^4.11.3`, `@material-ui/styles` `^4.11.3`), Deck.gl `^7.3.15`, `react-map-gl` `^5.3.12`, `worker-loader` `^2.0.0`, `react-vis` `^1.11.7`, FontAwesome 5.

---

## 1. Repository & Folder Structure

Top-level files and folders:
- `gatsby-config.js` — Registers `gatsby-plugin-material-ui`, `gatsby-plugin-react-helmet`, `gatsby-plugin-google-tagmanager`, `gatsby-source-filesystem` (pointing at `src/content`), `gatsby-transformer-remark` (+ `gatsby-remark-prismjs`), `gatsby-plugin-manifest`, and `gatsby-plugin-offline`.
- `gatsby-node.js` — Customizes Webpack via `onCreateWebpackConfig` to bundle `*.worker.js` files with `worker-loader` (`inline: true`) and sets `config.output.globalObject = "this"`.
- `gatsby-browser.js` & `gatsby-ssr.js` — Wrap the root element in `<ThemeContextProvider>` and `<Provider store={store}>`. Also import global CSS (`react-vis/dist/style.css`, `prismjs/themes/prism-tomorrow.css`, `typeface-roboto`), and `gatsby-ssr.js` injects `<PreSetTheme />` in `onRenderBody` to prevent dark/light flash.
- `package.json` — Scripts: `start` (`npm run develop` -> `gatsby develop`), `build` (`gatsby build`), `serve` (`gatsby serve`), `clean` (`gatsby clean`), `format`. No test runner (Jest/Vitest) is currently configured.
- `.eslintrc.js` — Extends `react-app`.

`src/` layout:
- `src/pages/` — Currently contains only `src/pages/index.js` (single-page entry for TSP Visualizer).
- `src/components/` — UI components:
  - Layout & Shell: `Layout.jsx`, `Menu.jsx`, `MenuHeader.jsx`, `MenuSection.jsx`, `MenuItem.jsx`, `OtherControls.jsx`, `ThemeToggle.js`, `SEO.jsx`
  - TSP Controls & Metrics: `MenuMetrics.jsx`, `MenuSolverControls.jsx`, `MenuPointControls.jsx`, `CoordinateInput.jsx`, `PseudocodeViewer.jsx`
  - Map & Comparison Views: `MapPlot.jsx`, `SplitMapPlot.jsx`, `ParallelComparisonView.jsx`
  - Modals: `InformationModal.jsx`, `IntroductionModal.jsx`, `AlgorithmModals.jsx`, `PerformanceAnalyzerModal.jsx`
  - Barrel export: `src/components/index.js`
- `src/store/` — Redux store (`store.js`, `actions.js`, `reducer.js`, `selectors.js`, `emitCustomEvent.js`).
- `src/solvers/` — TSP Web Worker solvers (`exhaustive/`, `heuristic-construction/`, `heuristic-improvement/`), shared `makeSolver.js` worker wrapper, `cost.js` (haversine distance, `pathCost`, geometric helpers), and `index.js` registry.
- `src/content/` — Markdown documentation files with frontmatter (`order`, `friendlyName`, `solverKey`, `type`, `defaults`) queried by GraphQL for algorithm info modals and dropdown lists (note existing folder spelling `heurisitc-construction` alongside `exhaustive` and `heuristic-improvement`, plus `introduction.md`).
- `src/hooks/` — Custom hooks: `useAlgorithmInfo.js`, `useIntroductionInfo.js`, `useIsFirstLoad.js`, `usePersistentState.js`, `useSolverWorker.js`, `useUpdateEffect.js`.
- `src/context/` — `ThemeContext.jsx`, `PreSetTheme.jsx`.
- `src/utils/` — `benchmarkEngine.js` (synchronous TSP benchmark runners, `computeMSTWeight`, `ALGORITHM_REGISTRY`, `runBranchAndBound`), `presets.js` (`PRESET_DATASETS`), `cityLabels.js`, `pseudocode.js`.
- `src/constants.js` — RGB/RGBA color constants for Deck.gl layers (`START_POINT_COLOR`, `POINT_COLOR`, `BEST_PATH_COLOR`, `EVALUATING_PATH_COLOR`, `EVALUATING_ERROR_COLOR`, `EVALUATING_SEGMENT_COLOR`) and `COLOR_MODE_KEY`.
- `src/images/` — `favicon.png`.

---

## 2. Redux Organization (Actions, Reducers, Selectors, Thunks)

- **Store (`src/store/store.js`):** Single-reducer Redux store created with `createStore(reducer, applyMiddleware(thunk))`.
- **Actions & Thunks (`src/store/actions.js`):**
  - Action types are string constants (e.g., `SET_ALGORITHM`, `START_SOLVING`, `SET_BEST_PATH`, `SET_EVALUATING_PATHS`, `SET_SOLVER_STEP`, `SET_SHOW_CITY_LABELS`, `UPDATE_POINTS`).
  - Simple synchronous action creators return `{ type, ... }`.
  - Thunks compose multiple dispatches using `(dispatch, getState) => { ... }`:
    - `setAlgorithm(algorithm, defaults)` resets evaluating state and updates active algorithm + defaults.
    - `resetSolverState()` dispatches `stopSolving()`, `resetEvaluatingStateAction()`, and `resetBestPathStateAction()`.
    - `startSolving(...args)` emits a GTM event (`emitCustomEvent.js`), clears evaluating state, and dispatches `startSolvingAction(...args)`.
    - `stopSolving()`, `startDefiningPoints()`, `setPointCount(count)`, `randomizePoints(bounds)`, and `setDefaultMap()`.
- **Reducer (`src/store/reducer.js`):**
  - Pure switch-case reducer holding flat state for TSP: `points` (`[lng, lat][]` initialized from `usTop12`), `viewport`, `algorithm`, `delay`, `evaluatingDetailLevel`, `maxEvaluatingDetailLevel`, `showBestPath`, `bestPath`, `bestCost`, `evaluatingPaths`, `evaluatingCost`, `running`, `fullSpeed`, `paused`, `startedRunningAt`, `pointCount`, `definingPoints`, `siteInfoOpen`, `algInfoOpen`, `showCityLabels`, `activeStepLine`, `activeStepMessage`.
  - Note: We can migrate/compose `store.js` using `combineReducers({ tsp: tspReducer, ... })` **only if** selectors/consumers stay intact, OR keep root TSP fields at top level alongside a nested `lab` slice (`combineReducers` or wrapped root reducer) so existing TSP selectors (`state => state.points`, etc.) keep working with zero edits to existing TSP code! Keeping top-level TSP state untouched and attaching `lab` state (or a custom composite reducer delegating `tsp` top-level keys + `state.lab`) avoids touching any existing selector or component.
- **Reselect Selectors (`src/store/selectors.js`):**
  - Base selectors read fields directly (`state => state.points`, `state => state.bestPath`, etc.).
  - Memoized `createSelector` selectors transform raw data for Deck.gl and UI display:
    - `selectPointsDisplay` -> maps `[lng, lat]` to `{ position, color }`
    - `selectBestPathDisplay`, `selectEvaluatingPathsDisplay`, `selectPlotPaths`
    - `selectBestCostDisplay`, `selectEvaluatingCostDisplay` (formatted `.toFixed(2)`).

---

## 3. How Solvers Are Registered

TSP solvers are registered in **two** places:
1. **Runtime worker registry (`src/solvers/index.js`):**
   - Imports each `*.worker.js` file as default constructor and exports a plain map keyed by `solverKey`:
     - Exhaustive: `random`, `depthFirstSearch`, `branchAndBoundOnCost`, `branchAndBoundOnCostAndCross`, `heldKarp`
     - Heuristic Construction: `nearestNeighbor`, `arbitraryInsertion`, `furthestInsertion`, `nearestInsertion`, `convexHull`, `simulatedAnnealing`, `mstApproximation`, `antColony`
     - Heuristic Improvement: `twoOptInversion`, `twoOptReciprocalExchange`
2. **Metadata & Modal Docs (`src/content/**/*.md` + `src/hooks/useAlgorithmInfo.js`):**
   - Markdown files specify YAML frontmatter (`order`, `friendlyName`, `solverKey`, `type`, `defaults: { evaluatingDetailLevel, maxEvaluatingDetailLevel }`).
   - `useAlgorithmInfo()` runs a Gatsby `useStaticQuery` GraphQL query over `allMarkdownRemark`, sorts by `order`, and returns frontmatter + compiled `html` for dropdown grouping (`MenuSolverControls.jsx`) and info modals (`AlgorithmModals.jsx`).
3. **Synchronous Benchmark Registry (`src/utils/benchmarkEngine.js`):**
   - Exports `ALGORITHM_REGISTRY` with synchronous JS runners (`runner`, `canRun(n)`, `complexity`, `category`) used by `PerformanceAnalyzerModal.jsx` and `computeMSTWeight` used in `MenuMetrics.jsx` and `SplitMapPlot.jsx`.

---

## 4. How Web Workers (`worker-loader`) Are Used

- **Webpack configuration (`gatsby-node.js`):** Any module matching `/\.worker\.js$/` is compiled with `worker-loader` (`inline: true`) so workers bundle inline without separate static URL issues in Gatsby dev/prod builds.
- **Worker Harness (`src/solvers/makeSolver.js`):**
  - `makeSolver(solverAsyncFn)` attaches `self.solverConfig` (`detailLevel`, `delay`, `fullSpeed`, `paused`, `stepRequested`) and helper methods on worker global `self`:
    - `self.setBestPath(path, cost)` -> posts Redux action `SET_BEST_PATH`
    - `self.setEvaluatingPaths(getPaths, level)` / `self.setEvaluatingPath(...)` -> posts `SET_EVALUATING_PATHS` when `detailLevel >= level`
    - `self.setSolverStep(line, message)` -> posts `SET_SOLVER_STEP`
    - `self.sleep()` / `self.waitPause()` -> honors pause, single-step (`stepRequested`), full-speed (`0ms`), and `delay` slider.
  - `wrapSolver` awaits the solver coroutine and automatically posts `actions.stopSolvingAction()` (`STOP_SOLVING`) on completion.
  - `self.onmessage` handles control actions sent from the main thread: `START_SOLVING`, `SET_DELAY`, `SET_EVALUATING_DETAIL_LEVEL`, `GO_FULL_SPEED`, `PAUSE`, `UNPAUSE`, `STEP_SOLVING`.
- **React Hook (`src/hooks/useSolverWorker.js`):**
  - Instantiates `new solvers[algorithm]()`, sets `worker.onmessage = ({ data }) => onSolverMessage(data)` (passing Redux `dispatch` directly in `src/pages/index.js`!), terminates and recreates the worker whenever `algorithm` changes, and exposes `{ postMessage, terminate }`.
- **Direct Worker Usage (`SplitMapPlot.jsx` & `ParallelComparisonView.jsx`):**
  - Instantiate 3 separate `new solvers[algKey]()` workers locally in `useRef`, intercept `onmessage` actions (`SET_EVALUATING_PATHS`, `SET_BEST_PATH`, `STOP_SOLVING`) into local React state, and terminate on stop/reset/unmount.

---

## 5. How Deck.gl / React-Map-GL Render the Map

- **Single Map (`src/components/MapPlot.jsx`):**
  - Uses `<MapGL {...viewport} ref={mapGlRef} width="100%" height={...} maxPitch={0} onViewportChange={onViewportChanged} disableTokenWarning={true} onNativeClick={...} doubleClickZoom={false} mapStyle={mapStyle}>`.
  - Map styles use free OpenFreeMap vector tile styles (`https://tiles.openfreemap.org/styles/dark` and `.../positron`), requiring no Mapbox token (`disableTokenWarning={true}`).
  - Inside `<MapGL>`, renders `<DeckGL viewState={viewport} layers={layers} />` (note: `DeckGL` overlays `ScatterplotLayer`, `PathLayer`, and conditionally `TextLayer` driven by `selectPointsDisplay`, `selectPlotPaths`, `selectShowCityLabels`).
  - Coordinates everywhere in the TSP map are `[longitude, latitude]`.
  - `useImperativeHandle` exposes `getBounds()` via `mapGlRef.current.getMap().getBounds()` for randomizing points within the visible viewport.
- **3-Way Split Map (`src/components/SplitMapPlot.jsx`) & Modal Race (`src/components/ParallelComparisonView.jsx`):**
  - Render 3 side-by-side columns, each with its own independent `useState` viewport (`viewport1`, `viewport2`, `viewport3`), individual `onViewportChange` handlers extracting `{ latitude, longitude, zoom, bearing, pitch }`, `<MapGL>` + `<DeckGL viewState={viewports[idx]} layers={allLayers[idx]} />`, and auto-fit bounding box zoom calculation (`computeFittedViewport`).

---

## 6. How Material-UI v4 Theme Is Defined

- **Theme Setup (`src/context/ThemeContext.jsx`):**
  - `ThemeContextProvider` persists `colorMode` (`"dark"` default, toggleable to `"light"`) in `localStorage` under `COLOR_MODE_KEY` (`"color-mode"`) using `usePersistentState`.
  - Creates theme with `@material-ui/core` `createTheme`:
    - `palette.primary`: `blue` (`@material-ui/core/colors/blue`)
    - `palette.secondary`: `orange` (`@material-ui/core/colors/orange`)
    - `palette.type`: `colorMode` (`"dark"` | `"light"`)
  - Wraps app with `<MUIThemeProvider theme={muiTheme}>` (from `@material-ui/styles`) and `<CssBaseline />`, and exposes `{ colorMode, setColorMode, toggleColorMode, muiTheme }` via `useThemeContext()`.
- **Styling Conventions:**
  - Components use `makeStyles(theme => ({ ... }))` from `@material-ui/core` or `@material-ui/styles`, referencing `theme.palette.type === "dark"`, `theme.palette.divider`, `theme.palette.secondary.main`, `theme.spacing(...)`, `theme.breakpoints.down("sm")`.
  - Icons use `@fortawesome/react-fontawesome` + `@fortawesome/free-solid-svg-icons`.

---

## 7. How Routing Works in Gatsby

- **Current Routing:**
  - Gatsby creates static routes automatically from `src/pages/**/*.js` (currently only `src/pages/index.js` -> `/`).
  - `gatsby-plugin-offline` and `gatsby-plugin-manifest` are active (`start_url: "/"`).
  - For stable URLs like `/lab/dp/lcs`, `/lab/dc/merge-sort`, `/lab/tools/master-theorem`, `/lab`, etc., Gatsby supports two clean approaches:
    1. **Static page files** in `src/pages/` (e.g., `src/pages/index.js` for TSP Lab, `src/pages/lab/index.js` for Home Dashboard, plus either explicit page components or Gatsby `createPages` in `gatsby-node.js` generating every registered algorithm/tool route cleanly at build & dev time with zero 404s on refresh and full SSR/offline compatibility).
    2. Using `gatsby-node.js` `createPages` driven directly by our central algorithm & tool catalog ensures **one source of truth** (adding an entry to the registry automatically creates its stable `/lab/<unit>/<id>` route in Gatsby, compatible with `gatsby develop`, `gatsby build`, and `gatsby-plugin-offline`), alongside `gatsby`'s `<Link>` / `navigate()`!
    - Note on `gatsby-node.js`: GraphQL/Babel JSX files work cleanly in `src/templates/AlgorithmRouteTemplate.jsx` (and tool/dashboard pages in `src/pages/lab/`), while keeping `src/pages/index.js` untouched or wrapped cleanly with the shared collapsible Lab Sidebar (`LabShell`) so `/` continues to be TSP Lab unchanged!

---

## 8. Proposed Folder Structure for the DAA Algorithm Lab (Phases 1–8)

All new DAA Lab code will live cleanly alongside existing TSP code without breaking or rewriting working TSP modules:

```text
docs/
  ARCHITECTURE_NOTES.md              # (this file)

src/
  pages/
    index.js                         # Existing TSP Lab (wrapped subtly with Lab sidebar toggle / nav)
    lab/
      index.js                       # DAA Algorithm Lab Home Dashboard (unit cards, recent, progress)
      tools/
        master-theorem.js            # Master Theorem Calculator
        complexity-fitter.js         # Empirical Complexity Fitter
        strategy-advisor.js          # Strategy Advisor
        quiz.js                      # Quiz Mode

  templates/
    AlgorithmRouteTemplate.jsx       # Gatsby createPages template rendering <AlgorithmPage /> for every registry entry

  lab/
    types/                           # JSDoc typedefs / schema contracts for StepEvent, AlgorithmPlugin, InputSpec
      pluginContract.js
    engine/
      playbackEngine.js              # Pure/helper logic for step history, snapshot/delta lookup, stats, verification
      stepWorkerHost.js              # Optional Web Worker runner for heavy Lab algorithms (following worker-loader pattern)
      labHeavy.worker.js             # Worker entry point for heavy non-TSP algorithms if needed
    registry/
      algorithmRegistry.js           # Central catalog: Unit I–VI metadata, route mapping, TSP syllabus links, tools list
    algorithms/
      unit1-basics/                  # Linear/Binary Search, Insertion/Selection/Bubble, BFS, DFS, TopoSort, Unit I explainers
      unit2-dc/                      # MergeSort, QuickSort, Inversions, Majority, Select/MedianOfMedians, ClosestPair, GCD, Karatsuba, ModExp, Enum, Josephus, Hanoi
      unit3-dp/                      # Fibonacci, Binomial, MCM, CoinChange, HeldKarp (TSP link + mask table), OBST, DAG-SP, Floyd-Warshall, LIS, LCS, Tree-IS
      unit4-greedy-backtracking/     # Kruskal, Prim, Dijkstra, FractionalKnapsack, ActivitySelection, Huffman, GreedyVsDP, NQueens, Coloring, HamCycle, SubsetSum, Sudoku
      unit5-flow/                    # Ford-Fulkerson / Edmonds-Karp, MaxFlow-MinCut, Bipartite Matching
      unit6-np/                      # SAT, 3-CNF SAT, Circuit-SAT, Poly Verifier, Clique, VertexCover, Reductions, P/NP diagram, Cook-Levin, Halting, ILP Viewer
    tspAdapter/
      tspSyllabusLinks.js            # Non-invasive adapter linking TSP Lab's Held-Karp, Hamiltonian Cycle, MST 2-Approx & compare modal

  components/
    lab/
      navigation/
        LabSidebar.jsx               # Collapsible MUI Drawer (Desktop persistent + Mobile temporary), search, persisted expansion, keyboard nav
        LabShell.jsx                 # Wraps Lab pages (and optionally provides top-left Lab nav switch on TSP Lab without altering TSP controls)
      layout/
        AlgorithmPage.jsx            # Shared page layout: Header, InputPanel, PlaybackControls, Visualizer host, Variables/Stats, InfoTabs, Compare
        InputPanel.jsx               # Random (size slider + cap warning), Preset (edge cases), Custom (validated input)
        PlaybackControls.jsx         # Play/Pause, Step Back/Forward, Reset, Speed slider, Scrubber, Keyboard shortcuts (Space, Left/Right)
        VariablesPanel.jsx           # Live variable watch & operation counters
        PseudocodePanel.jsx          # Line-highlighted pseudocode synced to active step + plain-English narration banner
        InfoTabs.jsx                 # Overview, Pseudocode, Complexity, Correctness, Step Log
        CompareDialog.jsx            # Reuses 3-way race / side-by-side step comparison for same-problem algorithms
      visualizers/
        ArrayVisualizer.jsx          # Bars/cells with role colors (comparing, pivot, sorted, swapping, found, window)
        RecursionTreeVisualizer.jsx  # Live recursion tree + active call stack panel
        DpTableVisualizer.jsx        # 1D/2D DP grid with dependency arrows and backtrace path highlight
        GraphVisualizer.jsx          # Interactive/draggable SVG graph + Queue/Stack/PQ/Union-Find/Dist array panels
        FlowNetworkVisualizer.jsx    # Capacities, flow/cap edges, side-by-side residual graph, S/T min-cut shading
        BoardVisualizer.jsx          # N-Queens & Sudoku grid with conflict/candidate annotations
        TreeVisualizer.jsx           # Huffman, OBST, Tree-IS, Decision Tree renderer
        Plane2DVisualizer.jsx        # 2D Euclidean canvas (Closest Pair strip & compared pair highlights)
        LogicVisualizer.jsx          # SAT clauses, truth table/assignment controls, interactive Circuit gates
        PlotVisualizer.jsx           # Asymptotic & empirical complexity charts (built on react-vis already in package.json)
        UnitInteractiveDemo.jsx      # Specialized renderers for Unit I/VI explainers (Asymptotics, Loop Invariant, P/NP map, ILP, Reductions)

  store/
    labReducer.js                    # Redux slice for Lab simulation state (stepHistory, currentStep, playback, inputs, sidebar state, recent/progress)
    labActions.js                    # Action creators & thunks for Lab playback, stepping, running, comparison
    labSelectors.js                  # Reselect selectors for Lab UI

  __tests__/ (or src/lab/__tests__/) # Pure unit tests for algorithm `run()` correctness & playback invariants
```

---

## 9. Important Observations & Constraints for Phase 1+

1. **Zero UI/State Library Additions:** Keep Material-UI v4 (`@material-ui/core` / `@material-ui/styles`), Redux + Redux-Thunk + Reselect, FontAwesome 5, and `react-vis` (already installed for plots) — do not install MUI v5, Tailwind, Zustand, or extra chart libraries.
2. **JSX Escaping Gotcha (Gatsby Babel):** Avoid raw backslashes like `\text` or `\le` inside JSX text strings (causes Babel Unicode escape build failures). Use Unicode (`≤`, `Ω`, `Θ`, `×`, `→`, `∈`) or JS string variables (`{"\\le"}`).
3. **SSR Safety (`gatsby build`):** Guard all `window`, `localStorage`, and `Worker` references with `typeof window !== "undefined"` so `gatsby build` SSR bundle generation succeeds cleanly.
4. **Testing Setup:** Currently `package.json` has no Jest test script (`eslint` and `prettier` only). In Phase 1, we should add a minimal Node-compatible or Jest test script (`npm test`) for pure algorithm `run()` unit tests without interfering with Gatsby dependencies.
5. **Preserve TSP Lab Exactness:** `/` (`src/pages/index.js`) and all TSP solvers/components stay intact. Adding the Lab sidebar toggle / navigation entry to TSP Lab should never alter TSP layout geometry, Deck.gl layers, 3-way split view, or Benchmark modal behavior.
