import React from "react";
import { useSelector } from "react-redux";
import { navigate } from "gatsby";
import {
  Box,
  Typography,
  Grid,
  Paper,
  Button,
  Chip,
  LinearProgress,
  makeStyles
} from "@material-ui/core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faFlask,
  faMapMarkedAlt,
  faPlay,
  faHistory,
  faCheckCircle
} from "@fortawesome/free-solid-svg-icons";
import { SEO } from "../../components";
import { LabShell } from "../../components/lab/navigation/LabShell";
import {
  SYLLABUS_UNITS,
  ALGORITHM_CATALOG,
  LAB_TOOLS,
  getCatalogEntryById
} from "../../lab/registry/algorithmRegistry";
import { selectLabRecentIds, selectLabVisitedIds } from "../../store/labSelectors";

const useStyles = makeStyles(theme => ({
  hero: {
    padding: theme.spacing(3),
    marginBottom: theme.spacing(3),
    border: `1px solid ${theme.palette.divider}`,
    background:
      theme.palette.type === "dark"
        ? "linear-gradient(135deg, #1e2430 0%, #191d24 100%)"
        : "linear-gradient(135deg, #f3f7ff 0%, #ffffff 100%)"
  },
  unitCard: {
    padding: theme.spacing(2.25),
    height: "100%",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    border: `1px solid ${theme.palette.divider}`
  },
  tspCard: {
    padding: theme.spacing(2.5),
    marginBottom: theme.spacing(3),
    border: `1px solid ${theme.palette.primary.main}`
  }
}));

const LabDashboardPage = () => {
  const classes = useStyles();
  const recentIds = useSelector(selectLabRecentIds);
  const visitedIds = useSelector(selectLabVisitedIds);

  const recentEntries = recentIds.map(id => getCatalogEntryById(id)).filter(Boolean);
  const totalImplemented = ALGORITHM_CATALOG.filter(a => a.implemented).length;

  return (
    <>
      <SEO subtitle="DAA Algorithm Lab" />
      <LabShell currentPath="/lab" title="DAA Algorithm Lab">
        <Paper className={classes.hero} elevation={1}>
          <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" style={{ gap: 16 }}>
            <Box maxWidth={700}>
              <Box display="flex" alignItems="center" style={{ gap: 10 }} mb={1}>
                <FontAwesomeIcon icon={faFlask} style={{ color: "#ff9800", fontSize: "1.4rem" }} width="0" />
                <Typography variant="h4" style={{ fontWeight: 700 }}>
                  DAA Algorithm Lab
                </Typography>
                <Chip
                  size="small"
                  color="secondary"
                  label={`${totalImplemented}/${ALGORITHM_CATALOG.length} Ready`}
                />
              </Box>
              <Typography variant="body1" color="textSecondary">
                Interactive step-by-step algorithm simulations aligned to the Design & Analysis of
                Algorithms syllabus (Units I–VI), featuring synchronized pseudocode, live variable
                traces, recursion trees, and the flagship TSP Visualizer.
              </Typography>
            </Box>

            <Box display="flex" flexWrap="wrap" style={{ gap: 10 }}>
              <Button
                variant="contained"
                color="secondary"
                onClick={() => navigate("/lab/unit1/binary-search")}
                startIcon={<FontAwesomeIcon icon={faPlay} width="0" />}
              >
                Try Binary Search
              </Button>
              <Button
                variant="contained"
                color="primary"
                onClick={() => navigate("/lab/dc/merge-sort")}
                startIcon={<FontAwesomeIcon icon={faPlay} width="0" />}
              >
                Try Merge Sort
              </Button>
              <Button
                variant="outlined"
                onClick={() => navigate("/")}
                startIcon={<FontAwesomeIcon icon={faMapMarkedAlt} width="0" />}
              >
                Open TSP Lab
              </Button>
            </Box>
          </Box>
        </Paper>

        {recentEntries.length > 0 && (
          <Box mb={3}>
            <Box display="flex" alignItems="center" style={{ gap: 8 }} mb={1.25}>
              <FontAwesomeIcon icon={faHistory} width="0" />
              <Typography variant="subtitle1" style={{ fontWeight: 700 }}>
                Recently Used
              </Typography>
            </Box>
            <Box display="flex" flexWrap="wrap" style={{ gap: 10 }}>
              {recentEntries.map(entry => (
                <Button
                  key={entry.id}
                  variant="outlined"
                  size="small"
                  onClick={() => navigate(entry.route)}
                  startIcon={<FontAwesomeIcon icon={faCheckCircle} style={{ color: "#4caf50" }} width="0" />}
                >
                  {entry.name}
                </Button>
              ))}
            </Box>
          </Box>
        )}

        <Paper className={classes.tspCard} elevation={1}>
          <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" style={{ gap: 12 }}>
            <Box>
              <Box display="flex" alignItems="center" style={{ gap: 8 }} mb={0.5}>
                <FontAwesomeIcon icon={faMapMarkedAlt} style={{ color: "#2979ff" }} width="0" />
                <Typography variant="h6" style={{ fontWeight: 700 }}>
                  TSP Lab (Flagship Visualizer)
                </Typography>
                <Chip size="small" color="primary" label="Syllabus-Linked" />
              </Box>
              <Typography variant="body2" color="textSecondary">
                Includes Held-Karp DP (Unit III), Hamiltonian Cycle & Branch-and-Bound (Unit IV/VI),
                MST 2-Approximation, 3-Way Parallel Split Map, and Performance Benchmark Modal.
              </Typography>
            </Box>
            <Button
              variant="contained"
              color="primary"
              onClick={() => navigate("/")}
              startIcon={<FontAwesomeIcon icon={faMapMarkedAlt} width="0" />}
            >
              Launch TSP Lab
            </Button>
          </Box>
        </Paper>

        <Typography variant="h6" style={{ fontWeight: 700, marginBottom: 12 }}>
          Lab Tools & Diagnostics
        </Typography>

        <Grid container spacing={2} style={{ marginBottom: 24 }}>
          {LAB_TOOLS.map(tool => (
            <Grid item xs={12} sm={6} md={3} key={tool.id}>
              <Paper
                elevation={1}
                style={{
                  padding: 16,
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  border: "1px solid rgba(150,150,150,0.25)"
                }}
              >
                <Typography variant="subtitle1" style={{ fontWeight: 700 }} gutterBottom>
                  {tool.name}
                </Typography>
                <Button
                  size="small"
                  variant="outlined"
                  color="secondary"
                  onClick={() => navigate(tool.route)}
                >
                  Open Tool
                </Button>
              </Paper>
            </Grid>
          ))}
        </Grid>

        <Typography variant="h6" style={{ fontWeight: 700, marginBottom: 12 }}>
          Syllabus Units
        </Typography>

        <Grid container spacing={2}>
          {SYLLABUS_UNITS.map(unit => {
            const entries = ALGORITHM_CATALOG.filter(a => a.unit === unit.id);
            const ready = entries.filter(a => a.implemented);
            const exploredCount = ready.filter(a => visitedIds.includes(a.id)).length;
            const progressPct = entries.length > 0 ? Math.round((ready.length / entries.length) * 100) : 0;

            return (
              <Grid item xs={12} sm={6} lg={4} key={unit.id}>
                <Paper
                  className={classes.unitCard}
                  elevation={1}
                  style={{ borderTop: `4px solid ${unit.accent}` }}
                >
                  <Box>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={0.75}>
                      <Typography variant="subtitle1" style={{ fontWeight: 700 }}>
                        {unit.title}
                      </Typography>
                      <Chip
                        size="small"
                        label={`${ready.length}/${entries.length} Active`}
                        color={ready.length > 0 ? "secondary" : "default"}
                        variant={ready.length > 0 ? "default" : "outlined"}
                      />
                    </Box>

                    <Typography variant="body2" color="textSecondary" paragraph>
                      {unit.description}
                    </Typography>

                    <Box mb={1.5}>
                      <Box display="flex" justifyContent="space-between" mb={0.5}>
                        <Typography variant="caption" color="textSecondary">
                          Catalog Readiness
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          Explored: {exploredCount}/{ready.length}
                        </Typography>
                      </Box>
                      <LinearProgress variant="determinate" value={progressPct} />
                    </Box>
                  </Box>

                  <Box display="flex" flexWrap="wrap" style={{ gap: 6 }}>
                    {ready.map(alg => (
                      <Chip
                        key={alg.id}
                        size="small"
                        clickable
                        color="primary"
                        label={alg.name}
                        onClick={() => navigate(alg.route)}
                      />
                    ))}
                    {ready.length === 0 && (
                      <Typography variant="caption" color="textSecondary">
                        Planned for upcoming build phases
                      </Typography>
                    )}
                  </Box>
                </Paper>
              </Grid>
            );
          })}
        </Grid>
      </LabShell>
    </>
  );
};

export default LabDashboardPage;
