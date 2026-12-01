import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useSelector } from "react-redux";
import {
  Box,
  Grid,
  Typography,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Slider,
  Paper,
  Chip,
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
  faClock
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

const computeFittedViewport = (pts, defaultVp = {}) => {
  if (!pts || pts.length === 0) {
    return {
      latitude: defaultVp.latitude || 38.0,
      longitude: defaultVp.longitude || -97.0,
      zoom: 3.2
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

  const usableWidth = 400;
  const usableHeight = 240;

  const zoomX = Math.log2((usableWidth * 360) / (lngDiff * 256));
  const zoomY = Math.log2((usableHeight * 180) / (latDiff * 256));
  const optimalZoom = Math.min(zoomX, zoomY) - 0.2;

  return {
    latitude: centerLat,
    longitude: centerLng,
    zoom: Math.max(1.0, Math.min(+(optimalZoom.toFixed(2)), 13))
  };
};

const useStyles = makeStyles(theme => ({
  root: {
    padding: theme.spacing(1)
  },
  controlBar: {
    padding: theme.spacing(2),
    marginBottom: theme.spacing(2),
    backgroundColor: theme.palette.type === "dark" ? "#2a2d32" : "#f5f7fa",
    borderRadius: theme.shape.borderRadius,
    border: `1px solid ${theme.palette.divider}`
  },
  panelCard: {
    padding: theme.spacing(1.5),
    display: "flex",
    flexDirection: "column",
    height: "100%",
    backgroundColor: theme.palette.type === "dark" ? "#22252a" : "#ffffff",
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: theme.shape.borderRadius,
    position: "relative"
  },
  mapWrapper: {
    width: "100%",
    height: "280px",
    borderRadius: "8px",
    overflow: "hidden",
    margin: "8px 0",
    position: "relative",
    backgroundColor: theme.palette.type === "dark" ? "#1a1c1e" : "#f0f2f5",
    border: `1px solid ${theme.palette.type === "dark" ? "#333" : "#ddd"}`
  },
  statsBox: {
    padding: theme.spacing(1.5),
    marginTop: "auto",
    borderRadius: "6px",
    backgroundColor: theme.palette.type === "dark" ? "#1a1c1e" : "#f8f9fa",
    border: `1px solid ${theme.palette.divider}`
  },
  statRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    margin: "4px 0"
  }
}));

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

export const ParallelComparisonView = () => {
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
    setViewport1(prev => ({ ...prev, ...nextVp }));
  }, []);

  const handleViewport2Change = useCallback(nextVp => {
    setViewport2(prev => ({ ...prev, ...nextVp }));
  }, []);

  const handleViewport3Change = useCallback(nextVp => {
    setViewport3(prev => ({ ...prev, ...nextVp }));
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

  // Status for each solver: idle, running, finished
  const [status, setStatus] = useState(["idle", "idle", "idle"]);
  const [costs, setCosts] = useState([null, null, null]);
  const [evaluatingCosts, setEvaluatingCosts] = useState([null, null, null]);
  const [elapsedTimes, setElapsedTimes] = useState([0, 0, 0]);

  // Paths state for DeckGL rendering
  const [paths1, setPaths1] = useState({ eval: [], best: [] });
  const [paths2, setPaths2] = useState({ eval: [], best: [] });
  const [paths3, setPaths3] = useState({ eval: [], best: [] });

  // Worker refs
  const worker1 = useRef(null);
  const worker2 = useRef(null);
  const worker3 = useRef(null);

  // Timers
  const startTime = useRef([0, 0, 0]);
  const timerInterval = useRef(null);

  const isAnyRunning = status.some(s => s === "running");

  // Clean up workers and timers on unmount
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
        id: `dialog-split-path-layer-${idx}`,
        data: combinedPaths,
        getPath: d => d.path,
        getColor: d => d.color,
        widthMinPixels: 3,
        widthMaxPixels: 6
      }),
      new ScatterplotLayer({
        id: `dialog-split-scatter-layer-${idx}`,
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

  const allLayers = [layers1, layers2, layers3];

  return (
    <Box className={classes.root}>
      {/* CONTROL & SELECTION BAR */}
      <Box className={classes.controlBar}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth size="small" variant="outlined">
              <InputLabel id="alg1-label">Algorithm 1 (Left)</InputLabel>
              <Select
                labelId="alg1-label"
                value={alg1}
                onChange={e => setAlg1(e.target.value)}
                label="Algorithm 1 (Left)"
                disabled={isAnyRunning}
              >
                {COMPARISON_ALGORITHMS.map(a => (
                  <MenuItem key={a.key} value={a.key} disabled={a.maxN && n > a.maxN}>
                    {a.name} {a.maxN && n > a.maxN ? `(Max N=${a.maxN})` : ""}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={4}>
            <FormControl fullWidth size="small" variant="outlined">
              <InputLabel id="alg2-label">Algorithm 2 (Center)</InputLabel>
              <Select
                labelId="alg2-label"
                value={alg2}
                onChange={e => setAlg2(e.target.value)}
                label="Algorithm 2 (Center)"
                disabled={isAnyRunning}
              >
                {COMPARISON_ALGORITHMS.map(a => (
                  <MenuItem key={a.key} value={a.key} disabled={a.maxN && n > a.maxN}>
                    {a.name} {a.maxN && n > a.maxN ? `(Max N=${a.maxN})` : ""}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={4}>
            <FormControl fullWidth size="small" variant="outlined">
              <InputLabel id="alg3-label">Algorithm 3 (Right)</InputLabel>
              <Select
                labelId="alg3-label"
                value={alg3}
                onChange={e => setAlg3(e.target.value)}
                label="Algorithm 3 (Right)"
                disabled={isAnyRunning}
              >
                {COMPARISON_ALGORITHMS.map(a => (
                  <MenuItem key={a.key} value={a.key} disabled={a.maxN && n > a.maxN}>
                    {a.name} {a.maxN && n > a.maxN ? `(Max N=${a.maxN})` : ""}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Typography variant="caption" color="textSecondary">
              Animation Delay (Speed): {delay} ms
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
          </Grid>

          <Grid item xs={12} sm={6}>
            <Box display="flex" justifyContent="flex-end" style={{ gap: 10 }}>
              <Button
                variant="contained"
                color="secondary"
                onClick={handleStartRace}
                disabled={isAnyRunning || !points || points.length < 3}
                startIcon={<FontAwesomeIcon icon={faPlay} width="0" />}
              >
                Start 3-Way Race
              </Button>
              <Button
                variant="outlined"
                color="primary"
                onClick={handleStop}
                disabled={!isAnyRunning}
                startIcon={<FontAwesomeIcon icon={faStop} width="0" />}
              >
                Stop
              </Button>
              <Button
                variant="outlined"
                onClick={handleReset}
                disabled={isAnyRunning}
                startIcon={<FontAwesomeIcon icon={faRedo} width="0" />}
              >
                Reset
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Box>

      {/* 3-WAY DIVIDED REAL MAP PANELS */}
      <Grid container spacing={2}>
        {[alg1, alg2, alg3].map((algKey, idx) => {
          const meta = getAlgMeta(algKey);
          const currentStatus = status[idx];
          const cost = costs[idx];
          const evalCost = evaluatingCosts[idx];
          const time = elapsedTimes[idx];
          const ratio = cost && mstBound ? +(cost / mstBound).toFixed(3) : null;

          return (
            <Grid item xs={12} md={4} key={`panel-${idx}`}>
              <Paper className={classes.panelCard} elevation={2}>
                {/* Header */}
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Typography variant="subtitle1" style={{ fontWeight: "bold" }}>
                    {meta.name}
                  </Typography>
                  <Chip
                    size="small"
                    label={
                      currentStatus === "running"
                        ? "Running"
                        : currentStatus === "finished"
                        ? "Finished"
                        : "Ready"
                    }
                    color={
                      currentStatus === "running"
                        ? "secondary"
                        : currentStatus === "finished"
                        ? "primary"
                        : "default"
                    }
                    icon={
                      currentStatus === "running" ? (
                        <FontAwesomeIcon icon={faSpinner} spin width="0" />
                      ) : currentStatus === "finished" ? (
                        <FontAwesomeIcon icon={faCheckCircle} width="0" />
                      ) : undefined
                    }
                  />
                </Box>
                <Typography variant="caption" color="textSecondary">
                  {meta.category} • <code>{meta.complexity}</code>
                </Typography>

                {/* Real Interactive MapGL + DeckGL Map */}
                <div className={classes.mapWrapper}>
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
                </div>

                {/* Live Stats Card */}
                <Box className={classes.statsBox}>
                  <div className={classes.statRow}>
                    <Typography variant="caption" color="textSecondary">
                      <FontAwesomeIcon icon={faRoad} width="0" style={{ marginRight: 4 }} />
                      Best Tour Cost:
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
                      Runtime Elapsed:
                    </Typography>
                    <Typography variant="body2">
                      {time > 0 ? `${time.toFixed(2)} s` : "0.00 s"}
                    </Typography>
                  </div>

                  <div className={classes.statRow}>
                    <Typography variant="caption" color="textSecondary">
                      Ratio vs MST Bound:
                    </Typography>
                    {ratio ? (
                      <Chip
                        size="small"
                        label={`${ratio}×`}
                        style={{
                          backgroundColor: ratio <= 1.25 ? "#e8f5e9" : "#fff3e0",
                          color: ratio <= 1.25 ? "#2e7d32" : "#e65100",
                          fontWeight: "bold",
                          height: 20
                        }}
                      />
                    ) : (
                      <Typography variant="caption">—</Typography>
                    )}
                  </div>
                </Box>
              </Paper>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
};
