import React, { useState, useMemo } from "react";
import {
  Box,
  Typography,
  Paper,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Chip
} from "@material-ui/core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChartLine } from "@fortawesome/free-solid-svg-icons";
import { SEO } from "../../../components";
import { LabShell } from "../../../components/lab/navigation/LabShell";
import { PlotVisualizer } from "../../../components/lab/visualizers/PlotVisualizer";
import { getImplementedPlugins } from "../../../lab/registry/algorithmRegistry";
import { runEmpiricalFit } from "../../../lab/tools/complexityFitter";

const ComplexityFitterPage = () => {
  const plugins = useMemo(
    () =>
      getImplementedPlugins().filter(p =>
        ["searching", "sorting", "inversions", "lcs", "lis", "all-pairs-sp", "matrix-chain"].includes(
          p.meta.problemType
        )
      ),
    []
  );

  const [selectedId, setSelectedId] = useState(
    plugins.find(p => p.meta.id === "merge-sort")?.meta.id || (plugins[0]?.meta.id || "binary-search")
  );
  const [fitResult, setFitResult] = useState(() => runEmpiricalFit("merge-sort"));

  const handleRun = () => {
    setFitResult(runEmpiricalFit(selectedId));
  };

  const plotPayload = useMemo(() => {
    if (!fitResult || fitResult.error) return null;
    return {
      title: `Measured Operations vs Best Fit (${fitResult.bestFit.label}, R² = ${fitResult.bestFit.r2})`,
      series: [
        {
          id: "empirical",
          label: "Measured Operations",
          color: "#ff9800",
          type: "scatter",
          data: fitResult.measurements.map(m => ({ x: m.x, y: m.y }))
        },
        {
          id: "fitted",
          label: `Best Fit ${fitResult.bestFit.label} (R²=${fitResult.bestFit.r2})`,
          color: "#29b6f6",
          type: "line",
          data: fitResult.bestFit.predicted
        }
      ],
      summaryStats: [
        { label: "Best Empirical Fit", value: fitResult.bestFit.label },
        { label: "R²", value: fitResult.bestFit.r2 },
        { label: "Theoretical Average", value: fitResult.theoretical?.average || "—" }
      ]
    };
  }, [fitResult]);

  return (
    <>
      <SEO subtitle="Empirical Complexity Fitter" />
      <LabShell currentPath="/lab/tools/complexity-fitter" title="Empirical Complexity Fitter">
        <Typography variant="h5" style={{ fontWeight: 700 }} gutterBottom>
          Empirical Complexity Fitter
        </Typography>
        <Typography variant="body2" color="textSecondary" paragraph>
          Executes any registered algorithm across increasing n, records exact operation counts and
          wall-clock runtime, and fits n, n log n, n², n³, and 2^n curves with least-squares R².
        </Typography>

        <Paper style={{ padding: 16, marginBottom: 16 }} variant="outlined">
          <Box display="flex" alignItems="center" flexWrap="wrap" style={{ gap: 12 }}>
            <FormControl variant="outlined" size="small" style={{ minWidth: 280 }}>
              <InputLabel>Select Algorithm</InputLabel>
              <Select
                label="Select Algorithm"
                value={selectedId}
                onChange={e => setSelectedId(e.target.value)}
              >
                {plugins.map(p => (
                  <MenuItem key={p.meta.id} value={p.meta.id}>
                    {p.meta.name} ({p.meta.complexity?.average})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Button
              variant="contained"
              color="secondary"
              onClick={handleRun}
              startIcon={<FontAwesomeIcon icon={faChartLine} width="0" />}
            >
              Measure & Fit Curves
            </Button>
          </Box>
        </Paper>

        {plotPayload && <PlotVisualizer payload={plotPayload} />}

        {fitResult && !fitResult.error && (
          <Paper style={{ padding: 16 }} variant="outlined">
            <Typography variant="subtitle2" style={{ fontWeight: 700 }} gutterBottom>
              Candidate Curve Fit Ranking (Theoretical: {fitResult.theoretical?.average})
            </Typography>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Model Class</TableCell>
                  <TableCell>Fitted Scale (c)</TableCell>
                  <TableCell>R² Score</TableCell>
                  <TableCell>Match</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {fitResult.fits.map((f, idx) => (
                  <TableRow key={f.id}>
                    <TableCell><strong>{f.label}</strong></TableCell>
                    <TableCell><code>{f.coeff}</code></TableCell>
                    <TableCell><code>{f.r2}</code></TableCell>
                    <TableCell>
                      {idx === 0 && <Chip size="small" color="primary" label="Best R² Fit" />}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        )}
      </LabShell>
    </>
  );
};

export default ComplexityFitterPage;
