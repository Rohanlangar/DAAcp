import React, { useRef, useState, useEffect, useMemo, useCallback } from "react";
import { useSelector } from "react-redux";
import {
  Box,
  Typography,
  Button,
  Select,
  MenuItem,
  FormControl,
  Slider,
  Paper,
  Chip,
  Tooltip,
  makeStyles
} from "@material-ui/core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlay,
  faStop,
  faRedo,
  faCheckCircle,
  faSpinner,
  faRoad,
  faClock,
  faBolt,
  faCrosshairs
} from "@fortawesome/free-solid-svg-icons";
import MapGL from "react-map-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import DeckGL from "@deck.gl/react";
import { ScatterplotLayer, PathLayer } from "@deck.gl/layers";

import solvers from "../solvers";
import * as actions from "../store/actions";
import * as selectors from "../store/selectors";
import { computeMSTWeight } from "../utils/benchmarkEngine";
import { useThemeContext } from "../context";
import {
  START_POINT_COLOR,
  POINT_COLOR,
  BEST_PATH_COLOR
} from "../constants";

const MAP_STYLES = {
  dark: "https://tiles.openfreemap.org/styles/dark",
  light: "https://tiles.openfreemap.org/styles/positron"
};

const COMPARISON_ALGORITHMS = [
  { key: "nearestNeighbor", name: "Nearest Neighbor", category: "Greedy Heuristic", complexity: "O(n²)" },
  { key: "mstApproximation", name: "MST 2-Approximation", category: "Approximation (≤ 2×)", complexity: "O(n²)" },
  { key: "heldKarp", name: "Held-Karp (DP)", category: "Exact Dynamic Programming", complexity: "O(n² · 2ⁿ)", maxN: 18 },
  { key: "twoOptInversion", name: "2-Opt Inversion", category: "Local Search", complexity: "O(n² per pass)" },
  { key: "simulatedAnnealing", name: "Simulated Annealing", category: "Metaheuristic", complexity: "O(k · n)" },
  { key: "antColony", name: "Ant Colony Optimization", category: "Swarm Intelligence", complexity: "O(I · m · n²)" },
  { key: "branchAndBoundOnCost", name: "Branch & Bound (Cost)", category: "Exact B&B", complexity: "O(n!) worst", maxN: 13 },
  { key: "convexHull", name: "Convex Hull", category: "Geometric", complexity: "O(n²)" },
  { key: "furthestInsertion", name: "Furthest Insertion", category: "Greedy Insertion", complexity: "O(n²)" }
];

// Helper to calculate fitted center & zoom so all points comfortably fit within narrower columns
const computeFittedViewport = (pts, defaultVp = {}) => {
  if (!pts || pts.length === 0) {
    return {
      latitude: defaultVp.latitude || 38.0,
      longitude: defaultVp.longitude || -97.0,
      zoom: 3.2,
      bearing: 0,
      pitch: 0
    };
  }

  let minLng = Infinity, maxLng = -Infinity;
  let minLat = Infinity, maxLat = -Infinity;

  for (const [lng, lat] of pts) {
    if (lng < minLng) minLng = lng;
    if (lng > maxLng) maxLng = lng;
    if (lat < minLat) minLat = lat;
    if (lat > maxLat) maxLat = lat;
  }

  const centerLng = (minLng + maxLng) / 2;
  const centerLat = (minLat + maxLat) / 2;
  const lngDiff = Math.max(maxLng - minLng, 0.05);
  const latDiff = Math.max(maxLat - minLat, 0.05);

  // Approximate usable column dimensions
  const usableWidth = 440;
  const usableHeight = 420;

  const zoomX = Math.log2((usableWidth * 360) / (lngDiff * 256));
  const zoomY = Math.log2((usableHeight * 180) / (latDiff * 256));
  const optimalZoom = Math.min(zoomX, zoomY) - 0.25;

  return {
    latitude: centerLat,
    longitude: centerLng,
    zoom: Math.max(1.0, Math.min(+(optimalZoom.toFixed(2)), 13)),
    bearing: 0,
    pitch: 0
  };
};

const useStyles = makeStyles(theme => ({
  rootWrapper: {
    flexGrow: 1,
    height: "100%",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    position: "relative"
  },
  topRibbonBar: {
    height: "54px",
    flexShrink: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 16px",
    backgroundColor: theme.palette.type === "dark" ? "#1e2126" : "#f5f7fa",
    borderBottom: `1px solid ${theme.palette.divider}`,
    zIndex: 20
  },
  ribbonControls: {
    display: "flex",
    alignItems: "center",
    gap: "10px"
  },
  mapColumnsContainer: {
    flexGrow: 1,
    height: "calc(100% - 54px)",
    display: "flex",
    flexDirection: "row",
    overflow: "hidden",
    position: "relative"
  },
  column: {
    flex: 1,
    height: "100%",
    position: "relative",
    borderRight: `2px solid ${theme.palette.type === "dark" ? "#2a2d32" : "#e0e0e0"}`,
    "&:last-child": {
      borderRight: "none"
    }
  },
  panelHeader: {
    position: "absolute",
    top: 10,
    left: 10,
    right: 10,
    zIndex: 10,
    backgroundColor: theme.palette.type === "dark" ? "rgba(24, 26, 30, 0.88)" : "rgba(255, 255, 255, 0.92)",
    backdropFilter: "blur(8px)",
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: "8px",
    padding: "6px 12px",
    boxShadow: "0 3px 10px rgba(0,0,0,0.25)"
  },
  panelStats: {
    position: "absolute",
    bottom: 10,
    left: 10,
    right: 10,
    zIndex: 10,
    backgroundColor: theme.palette.type === "dark" ? "rgba(24, 26, 30, 0.88)" : "rgba(255, 255, 255, 0.92)",
    backdropFilter: "blur(8px)",
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: "8px",
    padding: "8px 12px",
    boxShadow: "0 3px 12px rgba(0,0,0,0.25)"
  },
  statRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    margin: "2px 0"
  }
}));

export const SplitMapPlot = () => {
  const classes = useStyles();
  const { colorMode } = useThemeContext();
  const mapStyle = colorMode === "dark" ? MAP_STYLES.dark : MAP_STYLES.light;

  const points = useSelector(selectors.selectPoints);
  const viewport = useSelector(selectors.selectViewport);
  const n = points ? points.length : 0;

  // Independent movable viewport states for each of the 3 maps
  const [viewport1, setViewport1] = useState(() =>
    computeFittedViewport(points, viewport)
  );
  const [viewport2, setViewport2] = useState(() =>
    computeFittedViewport(points, viewport)
  );
  const [viewport3, setViewport3] = useState(() =>
    computeFittedViewport(points, viewport)
  );

  const viewports = useMemo(() => [viewport1, viewport2, viewport3], [viewport1, viewport2, viewport3]);

  // Fit all 3 maps to the current points
  const handleFitToPoints = useCallback(() => {
    const fitted = computeFittedViewport(points, viewport);
    setViewport1(fitted);
    setViewport2(fitted);
    setViewport3(fitted);
  }, [points, viewport]);

  // Auto-fit whenever points change
  useEffect(() => {
    if (points && points.length > 0) {
      handleFitToPoints();
    }
  }, [points]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleViewport1Change = useCallback(nextVp => {
    setViewport1({ latitude: nextVp.latitude, longitude: nextVp.longitude, zoom: nextVp.zoom, bearing: nextVp.bearing || 0, pitch: nextVp.pitch || 0 });
  }, []);

  const handleViewport2Change = useCallback(nextVp => {
    setViewport2({ latitude: nextVp.latitude, longitude: nextVp.longitude, zoom: nextVp.zoom, bearing: nextVp.bearing || 0, pitch: nextVp.pitch || 0 });
  }, []);

  const handleViewport3Change = useCallback(nextVp => {
    setViewport3({ latitude: nextVp.latitude, longitude: nextVp.longitude, zoom: nextVp.zoom, bearing: nextVp.bearing || 0, pitch: nextVp.pitch || 0 });
  }, []);

  const viewportHandlers = [handleViewport1Change, handleViewport2Change, handleViewport3Change];

  // MST Lower Bound
  const mstBound = useMemo(() => {
    if (points && points.length >= 3) {
      return computeMSTWeight(points);
    }
    return 0;
  }, [points]);

  // Points formatted for Deck.gl ScatterplotLayer
  const pointsDisplay = useMemo(() => {
    if (!points) return [];
    return points.map((p, idx) => ({
      position: [p[0], p[1]],
      color: idx === 0 ? START_POINT_COLOR : POINT_COLOR
    }));
  }, [points]);

  // Selected Algorithms
  const [alg1, setAlg1] = useState("nearestNeighbor");
  const [alg2, setAlg2] = useState("mstApproximation");
  const [alg3, setAlg3] = useState("heldKarp");
  const [delay, setDelay] = useState(25);

  // Solving states
  const [status, setStatus] = useState(["idle", "idle", "idle"]);
  const [costs, setCosts] = useState([null, null, null]);
  const [evaluatingCosts, setEvaluatingCosts] = useState([null, null, null]);
  const [elapsedTimes, setElapsedTimes] = useState([0, 0, 0]);

  // Paths state for DeckGL
  const [paths1, setPaths1] = useState({ eval: [], best: [] });
  const [paths2, setPaths2] = useState({ eval: [], best: [] });
  const [paths3, setPaths3] = useState({ eval: [], best: [] });

  // Worker instances
  const worker1 = useRef(null);
  const worker2 = useRef(null);
  const worker3 = useRef(null);

  // Timers
  const startTime = useRef([0, 0, 0]);
  const timerInterval = useRef(null);

  const isAnyRunning = status.some(s => s === "running");

  useEffect(() => {
    return () => {
      if (worker1.current) worker1.current.terminate();
      if (worker2.current) worker2.current.terminate();
      if (worker3.current) worker3.current.terminate();
      if (timerInterval.current) clearInterval(timerInterval.current);
    };
  }, []);

  const handleStop = () => {
    if (worker1.current) worker1.current.terminate();
    if (worker2.current) worker2.current.terminate();
    if (worker3.current) worker3.current.terminate();
    if (timerInterval.current) clearInterval(timerInterval.current);
    setStatus(prev => prev.map(s => (s === "running" ? "stopped" : s)));
  };

  const handleReset = () => {
    handleStop();
    setPaths1({ eval: [], best: [] });
    setPaths2({ eval: [], best: [] });
    setPaths3({ eval: [], best: [] });
    setCosts([null, null, null]);
    setEvaluatingCosts([null, null, null]);
    setElapsedTimes([0, 0, 0]);
    setStatus(["idle", "idle", "idle"]);
  };

  const handleStartRace = () => {
    if (!points || points.length < 3) return;

    handleReset();

    const selectedKeys = [alg1, alg2, alg3];
    const now = Date.now();
    startTime.current = [now, now, now];
    setStatus(["running", "running", "running"]);

    timerInterval.current = setInterval(() => {
      setElapsedTimes(prev => {
        const cur = Date.now();
        return prev.map((t, idx) =>
          startTime.current[idx] > 0 ? (cur - startTime.current[idx]) / 1000 : t
        );
      });
    }, 100);

    const setupWorker = (idx, algKey, setPaths, workerRef) => {
      if (!solvers[algKey]) return;

      const w = new solvers[algKey]();
      workerRef.current = w;

      w.onmessage = ({ data: action }) => {
        if (action.type === actions.SET_EVALUATING_PATHS) {
          setPaths(prev => ({
            ...prev,
            eval: action.paths || []
          }));
          if (action.cost) {
            setEvaluatingCosts(prev => {
              const updated = [...prev];
              updated[idx] = action.cost;
              return updated;
            });
          }
        } else if (action.type === actions.SET_BEST_PATH) {
          setPaths(prev => ({
            ...prev,
            best: action.path ? [{ path: action.path, color: BEST_PATH_COLOR }] : []
          }));
          if (action.cost) {
            setCosts(prev => {
              const updated = [...prev];
              updated[idx] = action.cost;
              return updated;
            });
          }
        } else if (action.type === actions.STOP_SOLVING) {
          const finalDuration = (Date.now() - startTime.current[idx]) / 1000;
          startTime.current[idx] = 0;
          setElapsedTimes(prev => {
            const updated = [...prev];
            updated[idx] = finalDuration;
            return updated;
          });
          setStatus(prev => {
            const updated = [...prev];
            updated[idx] = "finished";
            return updated;
          });
          setPaths(prev => ({ ...prev, eval: [] }));
        }
      };

      w.postMessage(actions.startSolvingAction(points, delay, 1));
    };

    setupWorker(0, selectedKeys[0], setPaths1, worker1);
    setupWorker(1, selectedKeys[1], setPaths2, worker2);
    setupWorker(2, selectedKeys[2], setPaths3, worker3);
  };

  const getAlgMeta = key => COMPARISON_ALGORITHMS.find(a => a.key === key) || {};

  const getLayersForPanel = (idx, pathsObj) => {
    const combinedPaths = [...pathsObj.eval, ...pathsObj.best];
    return [
      new PathLayer({
        id: `split-path-layer-${idx}`,
        data: combinedPaths,
        getPath: d => d.path,
        getColor: d => d.color,
        widthMinPixels: 3,
        widthMaxPixels: 6
      }),
      new ScatterplotLayer({
        id: `split-scatter-layer-${idx}`,
        data: pointsDisplay,
        getPosition: d => d.position,
        getFillColor: d => d.color,
        radiusMinPixels: 5,
        radiusMaxPixels: 7
      })
    ];
  };

  const layers1 = useMemo(() => getLayersForPanel(0, paths1), [paths1, pointsDisplay]);
  const layers2 = useMemo(() => getLayersForPanel(1, paths2), [paths2, pointsDisplay]);
  const layers3 = useMemo(() => getLayersForPanel(2, paths3), [paths3, pointsDisplay]);

  const algSelectors = [
    { value: alg1, setter: setAlg1 },
    { value: alg2, setter: setAlg2 },
    { value: alg3, setter: setAlg3 }
  ];

  const allLayers = [layers1, layers2, layers3];

  return (
    <div className={classes.rootWrapper}>
      {/* TOP RIBBON TOOLBAR */}
      <div className={classes.topRibbonBar}>
        <Box display="flex" alignItems="center">
          <Typography variant="button" style={{ fontWeight: "bold", marginRight: 10, fontSize: "0.85rem" }}>
            <FontAwesomeIcon icon={faBolt} style={{ color: "#ff9800", marginRight: 6 }} width="0" />
            3-Way Parallel Race
          </Typography>
          <Chip label={`${n} Cities`} size="small" variant="outlined" color="primary" />
        </Box>

        <div className={classes.ribbonControls}>
          <Button
            variant="contained"
            color="secondary"
            size="small"
            onClick={handleStartRace}
            disabled={isAnyRunning || !points || points.length < 3}
            startIcon={<FontAwesomeIcon icon={faPlay} width="0" />}
            style={{ fontWeight: "bold", borderRadius: "16px" }}
          >
            Start 3-Way Race
          </Button>
          <Button
            variant="outlined"
            color="primary"
            size="small"
            onClick={handleStop}
            disabled={!isAnyRunning}
            startIcon={<FontAwesomeIcon icon={faStop} width="0" />}
            style={{ borderRadius: "16px" }}
          >
            Stop
          </Button>
          <Button
            variant="outlined"
            size="small"
            onClick={handleReset}
            disabled={isAnyRunning}
            startIcon={<FontAwesomeIcon icon={faRedo} width="0" />}
            style={{ borderRadius: "16px" }}
          >
            Reset
          </Button>

          <Tooltip title="Reset view and fit all points into frame">
            <Button
              variant="outlined"
              size="small"
              onClick={handleFitToPoints}
              startIcon={<FontAwesomeIcon icon={faCrosshairs} width="0" />}
              style={{ borderRadius: "16px" }}
            >
              Fit View
            </Button>
          </Tooltip>

          <Box display="flex" alignItems="center" style={{ width: 130, marginLeft: 6 }}>
            <Typography variant="caption" color="textSecondary" style={{ marginRight: 6, whiteSpace: "nowrap" }}>
              {delay} ms
            </Typography>
            <Slider
              value={delay}
              onChange={(_, val) => setDelay(val)}
              min={0}
              max={100}
              step={5}
              disabled={isAnyRunning}
              color="secondary"
            />
          </Box>
        </div>

        <Box display="flex" alignItems="center">
          <Typography variant="caption" color="textSecondary" style={{ marginRight: 6 }}>
            MST Bound:
          </Typography>
          <Typography variant="caption" style={{ fontWeight: "bold", color: "#4caf50" }}>
            {mstBound ? `${Math.round(mstBound).toLocaleString()} km` : "—"}
          </Typography>
        </Box>
      </div>

      {/* 3 SPLIT MAP COLUMNS - FULLY MOVABLE & SYNCHRONIZED */}
      <div className={classes.mapColumnsContainer}>
        {[0, 1, 2].map(idx => {
          const algMeta = getAlgMeta(algSelectors[idx].value);
          const curStatus = status[idx];
          const cost = costs[idx];
          const evalCost = evaluatingCosts[idx];
          const time = elapsedTimes[idx];
          const ratio = cost && mstBound ? +(cost / mstBound).toFixed(3) : null;

          return (
            <div key={`split-col-${idx}`} className={classes.column}>
              {/* TOP HEADER */}
              <Paper className={classes.panelHeader} elevation={2}>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <FormControl size="small" style={{ minWidth: 150 }}>
                    <Select
                      value={algSelectors[idx].value}
                      onChange={e => algSelectors[idx].setter(e.target.value)}
                      disabled={isAnyRunning}
                      disableUnderline
                      style={{ fontWeight: "bold", fontSize: "0.9rem" }}
                    >
                      {COMPARISON_ALGORITHMS.map(a => (
                        <MenuItem key={a.key} value={a.key} disabled={a.maxN && n > a.maxN}>
                          {a.name} {a.maxN && n > a.maxN ? `(N≤${a.maxN})` : ""}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <Chip
                    size="small"
                    label={
                      curStatus === "running"
                        ? "Solving..."
                        : curStatus === "finished"
                        ? "Finished"
                        : "Ready"
                    }
                    color={
                      curStatus === "running"
                        ? "secondary"
                        : curStatus === "finished"
                        ? "primary"
                        : "default"
                    }
                    icon={
                      curStatus === "running" ? (
                        <FontAwesomeIcon icon={faSpinner} spin width="0" />
                      ) : curStatus === "finished" ? (
                        <FontAwesomeIcon icon={faCheckCircle} width="0" />
                      ) : undefined
                    }
                    style={{ fontWeight: 600, height: 22 }}
                  />
                </Box>
                <Typography variant="caption" color="textSecondary" style={{ display: "block" }}>
                  {algMeta.category} • <code>{algMeta.complexity}</code>
                </Typography>
              </Paper>

              {/* INDEPENDENTLY MOVABLE REAL MAP */}
              <MapGL
                {...viewports[idx]}
                width="100%"
                height="100%"
                mapStyle={mapStyle}
                disableTokenWarning={true}
                doubleClickZoom={false}
                maxPitch={0}
                onViewportChange={viewportHandlers[idx]}
                style={{ position: "absolute", top: 0, left: 0 }}
              >
                <DeckGL viewState={viewports[idx]} layers={allLayers[idx]} />
              </MapGL>

              {/* BOTTOM STATS OVERLAY */}
              <Paper className={classes.panelStats} elevation={2}>
                <div className={classes.statRow}>
                  <Typography variant="caption" color="textSecondary">
                    <FontAwesomeIcon icon={faRoad} width="0" style={{ marginRight: 4 }} />
                    Best Tour:
                  </Typography>
                  <Typography variant="body2" style={{ fontWeight: "bold", color: cost ? "#4caf50" : "inherit" }}>
                    {cost ? `${Math.round(cost).toLocaleString()} km` : "—"}
                  </Typography>
                </div>

                <div className={classes.statRow}>
                  <Typography variant="caption" color="textSecondary">
                    Evaluating:
                  </Typography>
                  <Typography variant="body2" style={{ color: "#ff9800" }}>
                    {evalCost ? `${Math.round(evalCost).toLocaleString()} km` : "—"}
                  </Typography>
                </div>

                <div className={classes.statRow}>
                  <Typography variant="caption" color="textSecondary">
                    <FontAwesomeIcon icon={faClock} width="0" style={{ marginRight: 4 }} />
                    Runtime:
                  </Typography>
                  <Typography variant="body2">
                    {time > 0 ? `${time.toFixed(2)} s` : "0.00 s"}
                  </Typography>
                </div>

                <div className={classes.statRow}>
                  <Typography variant="caption" color="textSecondary">
                    Ratio vs MST:
                  </Typography>
                  {ratio ? (
                    <Chip
                      size="small"
                      label={`${ratio}×`}
                      style={{
                        backgroundColor: ratio <= 1.25 ? "#e8f5e9" : "#fff3e0",
                        color: ratio <= 1.25 ? "#2e7d32" : "#e65100",
                        fontWeight: "bold",
                        height: 18
                      }}
                    />
                  ) : (
                    <Typography variant="caption">—</Typography>
                  )}
                </div>
              </Paper>
            </div>
          );
        })}
      </div>
    </div>
  );
};
