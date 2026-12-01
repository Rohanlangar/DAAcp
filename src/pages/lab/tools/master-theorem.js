import React, { useState, useMemo } from "react";
import {
  Box,
  Typography,
  Paper,
  Grid,
  TextField,
  Chip,
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow
} from "@material-ui/core";
import { SEO } from "../../../components";
import { LabShell } from "../../../components/lab/navigation/LabShell";
import { TreeVisualizer } from "../../../components/lab/visualizers/TreeVisualizer";
import {
  MASTER_THEOREM_PRESETS,
  solveMasterTheorem
} from "../../../lab/tools/masterTheorem";

const MasterTheoremPage = () => {
  const [a, setA] = useState(2);
  const [b, setB] = useState(2);
  const [k, setK] = useState(1);
  const [p, setP] = useState(0);

  const result = useMemo(
    () => solveMasterTheorem({ a: Number(a), b: Number(b), k: Number(k), p: Number(p) }),
    [a, b, k, p]
  );

  return (
    <>
      <SEO subtitle="Master Theorem Calculator" />
      <LabShell currentPath="/lab/tools/master-theorem" title="Master Theorem Calculator">
        <Typography variant="h5" style={{ fontWeight: 700 }} gutterBottom>
          Master Theorem Calculator
        </Typography>
        <Typography variant="body2" color="textSecondary" paragraph>
          Analyze recurrences of the form T(n) = a·T(n/b) + Θ(n^k · log^p n), determine the
          applicable Master Theorem case, inspect per-level work, and view the recursion tree.
        </Typography>

        <Paper style={{ padding: 16, marginBottom: 16 }} variant="outlined">
          <Typography variant="caption" color="textSecondary" style={{ fontWeight: 700 }} display="block" gutterBottom>
            SYLLABUS EXAMPLES
          </Typography>
          <Box display="flex" flexWrap="wrap" style={{ gap: 8 }} mb={2}>
            {MASTER_THEOREM_PRESETS.map(pre => (
              <Button
                key={pre.id}
                size="small"
                variant="outlined"
                onClick={() => {
                  setA(pre.a);
                  setB(pre.b);
                  setK(pre.k);
                  setP(pre.p);
                }}
              >
                {pre.label}
              </Button>
            ))}
          </Box>

          <Grid container spacing={2}>
            <Grid item xs={6} sm={3}>
              <TextField
                fullWidth
                size="small"
                type="number"
                variant="outlined"
                label="a (subproblems >= 1)"
                value={a}
                onChange={e => setA(e.target.value)}
              />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField
                fullWidth
                size="small"
                type="number"
                variant="outlined"
                label="b (shrink factor > 1)"
                value={b}
                onChange={e => setB(e.target.value)}
              />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField
                fullWidth
                size="small"
                type="number"
                variant="outlined"
                label="k in f(n) = n^k log^p n"
                value={k}
                onChange={e => setK(e.target.value)}
              />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField
                fullWidth
                size="small"
                type="number"
                variant="outlined"
                label="p (log exponent)"
                value={p}
                onChange={e => setP(e.target.value)}
              />
            </Grid>
          </Grid>
        </Paper>

        {result.valid ? (
          <>
            <Paper style={{ padding: 20, marginBottom: 16 }} variant="outlined">
              <Box display="flex" alignItems="center" flexWrap="wrap" style={{ gap: 10 }} mb={1}>
                <Chip color="primary" label={`T(n) = ${result.a}T(n/${result.b}) + Θ(${result.fExpr})`} />
                <Chip color="secondary" label={result.caseName} />
                <Chip variant="outlined" label={`log_${result.b}(${result.a}) = ${result.critExp}`} />
              </Box>
              <Typography variant="h6" style={{ fontWeight: 700, color: "#4caf50" }} gutterBottom>
                Solution: T(n) = {result.solution}
              </Typography>
              <Typography variant="body2" color="textSecondary">
                {result.explanation}
              </Typography>
            </Paper>

            <Grid container spacing={2}>
              <Grid item xs={12} md={5}>
                <Paper style={{ padding: 16 }} variant="outlined">
                  <Typography variant="subtitle2" style={{ fontWeight: 700 }} gutterBottom>
                    Per-Level Cost Breakdown
                  </Typography>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Level</TableCell>
                        <TableCell>Nodes (a^i)</TableCell>
                        <TableCell>Subproblem Size</TableCell>
                        <TableCell>Level Work</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {result.levels.map(lvl => (
                        <TableRow key={lvl.level}>
                          <TableCell>{lvl.level}</TableCell>
                          <TableCell>{lvl.subproblems}</TableCell>
                          <TableCell><code>{lvl.subSize}</code></TableCell>
                          <TableCell><code>{lvl.costExpr}</code></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Paper>
              </Grid>

              <Grid item xs={12} md={7}>
                <TreeVisualizer
                  payload={{
                    title: `Recursion Tree Structure (a = ${result.a}, b = ${result.b})`,
                    nodes: result.treeNodes,
                    activeNodeId: "L0-0"
                  }}
                />
              </Grid>
            </Grid>
          </>
        ) : (
          <Typography color="error">{result.error}</Typography>
        )}
      </LabShell>
    </>
  );
};

export default MasterTheoremPage;
