import React, { useState } from "react";
import { useSelector } from "react-redux";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Tabs,
  Tab,
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  CircularProgress,
  Grid,
  makeStyles
} from "@material-ui/core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChartBar, faBolt, faBook, faTree, faClock, faRoad } from "@fortawesome/free-solid-svg-icons";
import * as selectors from "../store/selectors";
import {
  computeMSTWeight,
  ALGORITHM_REGISTRY,
  runBranchAndBound
} from "../utils/benchmarkEngine";
import { ParallelComparisonView } from "./ParallelComparisonView";

const useStyles = makeStyles(theme => ({
  dialogPaper: {
    minHeight: "80vh",
    maxHeight: "90vh"
  },
  statCard: {
    padding: theme.spacing(2),
    textAlign: "center",
    backgroundColor: theme.palette.type === "dark" ? "#2a2d32" : "#f5f7fa",
    borderRadius: theme.shape.borderRadius,
    border: `1px solid ${theme.palette.divider}`
  },
  barContainer: {
    display: "flex",
    alignItems: "center",
    margin: "6px 0"
  },
  barLabel: {
    width: "160px",
    fontSize: "0.85rem",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis"
  },
  barTrack: {
    flexGrow: 1,
    height: "18px",
    backgroundColor: theme.palette.type === "dark" ? "#333" : "#e0e0e0",
    borderRadius: "9px",
    overflow: "hidden",
    margin: "0 10px"
  },
  barFillCost: {
    height: "100%",
    backgroundColor: "#4caf50",
    borderRadius: "9px",
    transition: "width 0.4s ease-in-out"
  },
  barFillTime: {
    height: "100%",
    backgroundColor: "#2196f3",
    borderRadius: "9px",
    transition: "width 0.4s ease-in-out"
  },
  barValue: {
    width: "80px",
    fontSize: "0.82rem",
    fontWeight: "bold",
    textAlign: "right"
  }
}));

export const PerformanceAnalyzerModal = ({ open, onClose }) => {
  const classes = useStyles();
  const [tabIndex, setTabIndex] = useState(0);
  const [runningBenchmark, setRunningBenchmark] = useState(false);
  const [results, setResults] = useState(null);
  const [mstBound, setMstBound] = useState(null);
  const [bbMetrics, setBbMetrics] = useState(null);

  const points = useSelector(selectors.selectPoints);

  const handleRunBenchmark = () => {
    if (!points || points.length < 3) return;
    setRunningBenchmark(true);

    setTimeout(() => {
      const mst = computeMSTWeight(points);
      setMstBound(mst);

      const benchmarkResults = [];
      for (const alg of ALGORITHM_REGISTRY) {
        if (!alg.canRun(points.length)) {
          benchmarkResults.push({
            key: alg.key,
            name: alg.name,
            category: alg.category,
            complexity: alg.complexity,
            skipped: true,
            skipReason: `N=${points.length} exceeds safety threshold`
          });
          continue;
        }

        const t0 = performance.now();
        const output = alg.runner(points);
        const t1 = performance.now();
        const duration = Math.max(0.01, +(t1 - t0).toFixed(2));

        benchmarkResults.push({
          key: alg.key,
          name: alg.name,
          category: alg.category,
          complexity: alg.complexity,
          cost: Math.round(output.cost),
          timeMs: duration,
          ratio: mst > 0 ? +(output.cost / mst).toFixed(3) : 1.0,
          skipped: false
        });
      }

      setResults(benchmarkResults);

      // Branch & Bound metrics if N is small
      if (points.length <= 11) {
        const bb = runBranchAndBound(points);
        setBbMetrics(bb);
      } else {
        setBbMetrics(null);
      }

      setRunningBenchmark(false);
    }, 50);
  };

  const maxCost = results
    ? Math.max(...results.filter(r => !r.skipped).map(r => r.cost), 1)
    : 1;
  const maxTime = results
    ? Math.max(...results.filter(r => !r.skipped).map(r => r.timeMs), 1)
    : 1;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      classes={{ paper: classes.dialogPaper }}
    >
      <DialogTitle>
        <Grid container alignItems="center" justify="space-between">
          <Grid item>
            <Typography variant="h6" component="div">
              <FontAwesomeIcon icon={faChartBar} style={{ marginRight: 8, color: "#f50057" }} />
              TSP Performance Analyzer & Benchmark Suite
            </Typography>
          </Grid>
          <Grid item>
            <Chip
              label={`${points ? points.length : 0} Cities`}
              color="primary"
              size="small"
              variant="outlined"
            />
          </Grid>
        </Grid>
      </DialogTitle>

      <Tabs
        value={tabIndex}
        onChange={(_, val) => setTabIndex(val)}
        indicatorColor="secondary"
        textColor="secondary"
        variant="fullWidth"
      >
        <Tab label="Live 3-Way Parallel Race" />
        <Tab label="Batch Benchmark & Charts" />
        <Tab label="DAA Complexity Theory" />
        <Tab label="Branch & Bound Pruning" />
      </Tabs>

      <DialogContent dividers>
        {/* TAB 0: LIVE 3-WAY PARALLEL RACE */}
        {tabIndex === 0 && <ParallelComparisonView />}

        {/* TAB 1: BENCHMARK RESULTS & CHARTS */}
        {tabIndex === 1 && (
          <Box>
            <Grid container spacing={2} style={{ marginBottom: 16 }}>
              <Grid item xs={12} sm={4}>
                <Box className={classes.statCard}>
                  <Typography variant="caption" color="textSecondary">Active Cities (N)</Typography>
                  <Typography variant="h5">{points ? points.length : 0}</Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Box className={classes.statCard}>
                  <Typography variant="caption" color="textSecondary">MST Lower Bound</Typography>
                  <Typography variant="h5" style={{ color: "#4caf50" }}>
                    {mstBound ? `${Math.round(mstBound)} km` : "Run to Compute"}
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={4}>
                <Box className={classes.statCard}>
                  <Typography variant="caption" color="textSecondary">Tested Algorithms</Typography>
                  <Typography variant="h5">
                    {results ? results.filter(r => !r.skipped).length : ALGORITHM_REGISTRY.length}
                  </Typography>
                </Box>
              </Grid>
            </Grid>

            <Box textAlign="center" marginY={2}>
              <Button
                variant="contained"
                color="secondary"
                size="large"
                startIcon={<FontAwesomeIcon icon={faBolt} />}
                onClick={handleRunBenchmark}
                disabled={runningBenchmark || !points || points.length < 3}
              >
                {runningBenchmark ? "Benchmarking All Algorithms..." : "Run Head-to-Head Benchmark"}
              </Button>
            </Box>

            {runningBenchmark && (
              <Box display="flex" justifyContent="center" alignItems="center" my={4}>
                <CircularProgress color="secondary" />
              </Box>
            )}

            {results && !runningBenchmark && (
              <>
                <Typography variant="subtitle1" gutterBottom style={{ fontWeight: 600, marginTop: 16 }}>
                  <FontAwesomeIcon icon={faRoad} style={{ marginRight: 6 }} /> Comparative Benchmark Results
                </Typography>
                <TableContainer component={Paper} variant="outlined" style={{ marginBottom: 24 }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell><strong>Algorithm</strong></TableCell>
                        <TableCell><strong>Category</strong></TableCell>
                        <TableCell align="right"><strong>Distance (km)</strong></TableCell>
                        <TableCell align="right"><strong>Runtime (ms)</strong></TableCell>
                        <TableCell align="right"><strong>Ratio to MST Bound</strong></TableCell>
                        <TableCell align="center"><strong>Complexity</strong></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {results.map(row => (
                        <TableRow key={row.key}>
                          <TableCell style={{ fontWeight: 500 }}>{row.name}</TableCell>
                          <TableCell>
                            <Chip size="small" label={row.category} variant="outlined" />
                          </TableCell>
                          <TableCell align="right">
                            {row.skipped ? (
                              <Typography variant="caption" color="error">{row.skipReason}</Typography>
                            ) : (
                              <strong>{row.cost.toLocaleString()}</strong>
                            )}
                          </TableCell>
                          <TableCell align="right">
                            {!row.skipped ? `${row.timeMs} ms` : "—"}
                          </TableCell>
                          <TableCell align="right">
                            {!row.skipped ? (
                              <Chip
                                size="small"
                                label={`${row.ratio}×`}
                                style={{
                                  backgroundColor: row.ratio <= 1.25 ? "#e8f5e9" : "#fff3e0",
                                  color: row.ratio <= 1.25 ? "#2e7d32" : "#e65100",
                                  fontWeight: "bold"
                                }}
                              />
                            ) : "—"}
                          </TableCell>
                          <TableCell align="center">
                            <code>{row.complexity}</code>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>

                <Typography variant="subtitle1" gutterBottom style={{ fontWeight: 600 }}>
                  <FontAwesomeIcon icon={faRoad} style={{ marginRight: 6 }} /> Tour Length Comparison (Shorter is Better)
                </Typography>
                {results.filter(r => !r.skipped).map(r => (
                  <Box key={`bar-cost-${r.key}`} className={classes.barContainer}>
                    <Typography className={classes.barLabel}>{r.name}</Typography>
                    <div className={classes.barTrack}>
                      <div
                        className={classes.barFillCost}
                        style={{ width: `${Math.min(100, (r.cost / maxCost) * 100)}%` }}
                      />
                    </div>
                    <Typography className={classes.barValue}>{r.cost} km</Typography>
                  </Box>
                ))}

                <Typography variant="subtitle1" gutterBottom style={{ fontWeight: 600, marginTop: 24 }}>
                  <FontAwesomeIcon icon={faClock} style={{ marginRight: 6 }} /> Execution Time Comparison (Lower is Faster)
                </Typography>
                {results.filter(r => !r.skipped).map(r => (
                  <Box key={`bar-time-${r.key}`} className={classes.barContainer}>
                    <Typography className={classes.barLabel}>{r.name}</Typography>
                    <div className={classes.barTrack}>
                      <div
                        className={classes.barFillTime}
                        style={{ width: `${Math.min(100, Math.max(5, (r.timeMs / maxTime) * 100))}%` }}
                      />
                    </div>
                    <Typography className={classes.barValue}>{r.timeMs} ms</Typography>
                  </Box>
                ))}
              </>
            )}
          </Box>
        )}

        {/* TAB 2: DAA COMPLEXITY THEORY */}
        {tabIndex === 2 && (
          <Box py={1}>
            <Typography variant="h6" gutterBottom>
              <FontAwesomeIcon icon={faBook} style={{ marginRight: 8, color: "#2196f3" }} />
              Theoretical Paradigm Comparison (DAA Syllabus Reference)
            </Typography>
            <Typography variant="body2" color="textSecondary" paragraph>
              The Traveling Salesperson Problem (TSP) is a classic <strong>NP-Hard</strong> problem in combinatorial optimization. Below is a rigorous analysis of the different algorithmic paradigms implemented in this project:
            </Typography>

            <TableContainer component={Paper} variant="outlined" style={{ marginBottom: 20 }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell><strong>Paradigm</strong></TableCell>
                    <TableCell><strong>Algorithm</strong></TableCell>
                    <TableCell><strong>Time Complexity</strong></TableCell>
                    <TableCell><strong>Space Complexity</strong></TableCell>
                    <TableCell><strong>Approximation Guarantee</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow>
                    <TableCell><strong>Brute Force</strong></TableCell>
                    <TableCell>DFS / Exhaustive Permutations</TableCell>
                    <TableCell><code>O(V!)</code></TableCell>
                    <TableCell><code>O(V)</code></TableCell>
                    <TableCell>Exact Optimal (Feasible for V ≤ 11)</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><strong>Dynamic Programming</strong></TableCell>
                    <TableCell>Held-Karp (Bellman-Held-Karp)</TableCell>
                    <TableCell><code>O(V² · 2^V)</code></TableCell>
                    <TableCell><code>O(V · 2^V)</code></TableCell>
                    <TableCell>Exact Optimal (Feasible for V ≤ 20)</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><strong>Branch & Bound</strong></TableCell>
                    <TableCell>B&B with Cost Bounding</TableCell>
                    <TableCell><code>O(V!) worst-case</code></TableCell>
                    <TableCell><code>O(V)</code></TableCell>
                    <TableCell>Exact Optimal with exponential pruning</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><strong>Greedy Heuristic</strong></TableCell>
                    <TableCell>Nearest Neighbor</TableCell>
                    <TableCell><code>O(V²)</code></TableCell>
                    <TableCell><code>O(V)</code></TableCell>
                    <TableCell>No constant factor bound (can be O(log V) · OPT)</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><strong>Approximation</strong></TableCell>
                    <TableCell>MST 2-Approximation</TableCell>
                    <TableCell><code>O(V²)</code></TableCell>
                    <TableCell><code>O(V)</code></TableCell>
                    <TableCell><strong>Factor ≤ 2.0</strong> on Metric TSP</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><strong>Local Search</strong></TableCell>
                    <TableCell>2-Opt Inversion</TableCell>
                    <TableCell><code>O(V² per pass)</code></TableCell>
                    <TableCell><code>O(V)</code></TableCell>
                    <TableCell>2-optimal local minimum (no crossings)</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell><strong>Metaheuristic</strong></TableCell>
                    <TableCell>Simulated Annealing & Ant Colony (ACO)</TableCell>
                    <TableCell><code>O(k · V²)</code></TableCell>
                    <TableCell><code>O(V²)</code></TableCell>
                    <TableCell>Empirically near-optimal (probabilistic)</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>

            <Typography variant="subtitle1" style={{ fontWeight: 600 }}>Key Theoretical Theorems:</Typography>
            <ul>
              <li>
                <strong>Metric TSP Condition (Triangle Inequality):</strong> For all vertices u, v, w: <code>dist(u, w) ≤ dist(u, v) + dist(v, w)</code>. Under this condition, polynomial-time constant-factor approximations (like MST 2-approx) exist.
              </li>
              <li>
                <strong>Inapproximability of General TSP:</strong> If the triangle inequality does not hold, no polynomial-time α-approximation algorithm exists for any constant α ≥ 1 unless P = NP.
              </li>
              <li>
                <strong>MST Lower Bound:</strong> Removing any edge from an optimal Hamiltonian cycle yields a Hamiltonian path, which is a spanning tree. Therefore, <code>Weight(MST) ≤ OPT(TSP)</code>.
              </li>
            </ul>
          </Box>
        )}

        {/* TAB 3: BRANCH & BOUND PRUNING INSPECTOR */}
        {tabIndex === 3 && (
          <Box py={1}>
            <Typography variant="h6" gutterBottom>
              <FontAwesomeIcon icon={faTree} style={{ marginRight: 8, color: "#ff9800" }} />
              Branch and Bound State Space Tree & Pruning Efficiency
            </Typography>
            <Typography variant="body2" color="textSecondary" paragraph>
              In DAA, Branch and Bound reduces the search space by evaluating an upper bound (best complete tour found so far) against a lower bound of partial paths. If a partial tour exceeds the current best, the entire subtree is pruned.
            </Typography>

            {points && points.length > 11 ? (
              <Box bgcolor="#fff3e0" p={2} borderRadius={4}>
                <Typography color="error">
                  <strong>City count ({points.length}) exceeds small tree limit (≤ 11):</strong>
                  <br />
                  For V = {points.length}, the complete search tree contains {(points.length - 1)}! / 2 nodes. Set city count to ≤ 11 using the slider or presets to inspect live pruning efficiency.
                </Typography>
              </Box>
            ) : bbMetrics ? (
              <Grid container spacing={2}>
                <Grid item xs={12} sm={4}>
                  <Box className={classes.statCard}>
                    <Typography variant="caption" color="textSecondary">States Explored</Typography>
                    <Typography variant="h5" style={{ color: "#2196f3" }}>
                      {bbMetrics.statesExplored.toLocaleString()}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Box className={classes.statCard}>
                    <Typography variant="caption" color="textSecondary">Subtrees Pruned</Typography>
                    <Typography variant="h5" style={{ color: "#f50057" }}>
                      {bbMetrics.branchesPruned.toLocaleString()}
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Box className={classes.statCard}>
                    <Typography variant="caption" color="textSecondary">Optimal Tour Length</Typography>
                    <Typography variant="h5" style={{ color: "#4caf50" }}>
                      {Math.round(bbMetrics.cost)} km
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            ) : (
              <Box textAlign="center" my={3}>
                <Button
                  variant="outlined"
                  color="secondary"
                  onClick={handleRunBenchmark}
                >
                  Run Benchmark to Calculate Pruning Metrics
                </Button>
              </Box>
            )}
          </Box>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} color="primary" variant="outlined">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};
