import React, { useState, useEffect, useMemo } from "react";
import { navigate } from "gatsby";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  Paper,
  Box,
  Typography,
  Chip,
  Select,
  MenuItem,
  Slider,
  ButtonGroup,
  useMediaQuery,
  useTheme
} from "@material-ui/core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPlay, faPause, faStepBackward, faStepForward, faRedo, faMapMarkedAlt } from "@fortawesome/free-solid-svg-icons";
import { getSameProblemPlugins } from "../../../lab/registry/algorithmRegistry";
import { normalizeRunOutput, resolveStepPayload } from "../../../lab/engine/playbackEngine";
import {
  ArrayVisualizer,
  DpTableVisualizer,
  GraphVisualizer,
  FlowNetworkVisualizer
} from "../visualizers";

export const CompareDialog = ({ open, onClose, primaryPlugin, currentInput }) => {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down("sm"));

  const peers = useMemo(
    () => (primaryPlugin ? getSameProblemPlugins(primaryPlugin.meta.problemType) : []),
    [primaryPlugin]
  );

  const [selectedIds, setSelectedIds] = useState([]);
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!open || peers.length === 0 || !primaryPlugin) return;
    const defaults = [primaryPlugin.meta.id];
    peers.forEach(p => {
      if (defaults.length < 3 && !defaults.includes(p.meta.id)) {
        defaults.push(p.meta.id);
      }
    });
    setSelectedIds(defaults);
    setStepIdx(0);
    setPlaying(false);
  }, [open, primaryPlugin, peers]);

  const runs = useMemo(() => {
    if (!open || !currentInput) return [];
    return selectedIds.map(id => {
      const p = peers.find(x => x.meta.id === id);
      if (!p) return null;
      const val = p.validateInput ? p.validateInput(currentInput) : { valid: true, normalized: currentInput };
      const inputToRun = val.valid ? val.normalized || currentInput : p.meta.presets[0].input;
      const out = normalizeRunOutput(p.run(inputToRun));
      return { plugin: p, output: out, fallbackUsed: !val.valid };
    }).filter(Boolean);
  }, [open, selectedIds, peers, currentInput]);

  const maxSteps = useMemo(
    () => Math.max(1, ...runs.map(r => r.output.steps.length)),
    [runs]
  );

  useEffect(() => {
    if (!playing) return undefined;
    const timer = setInterval(() => {
      setStepIdx(prev => {
        if (prev + 1 >= maxSteps) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 450);
    return () => clearInterval(timer);
  }, [playing, maxSteps]);

  if (!primaryPlugin) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xl" fullWidth fullScreen={fullScreen}>
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" style={{ gap: 8 }}>
          <Typography variant="h6" style={{ fontWeight: 700 }}>
            Side-by-Side Comparison ({primaryPlugin.meta.problemType})
          </Typography>
          {primaryPlugin.meta.problemType === "tsp" && (
            <Button
              size="small"
              color="primary"
              variant="outlined"
              onClick={() => navigate("/")}
              startIcon={<FontAwesomeIcon icon={faMapMarkedAlt} width="0" />}
            >
              Open 3-Way Map Race in TSP Lab
            </Button>
          )}
        </Box>
      </DialogTitle>

      <DialogContent dividers>
        <Paper variant="outlined" style={{ padding: 12, marginBottom: 16 }}>
          <Box display="flex" alignItems="center" flexWrap="wrap" style={{ gap: 16 }}>
            <ButtonGroup size="small" variant="outlined" color="secondary">
              <Button onClick={() => setStepIdx(s => Math.max(0, s - 1))} disabled={stepIdx <= 0}>
                <FontAwesomeIcon icon={faStepBackward} width="0" />
              </Button>
              <Button
                variant="contained"
                color="secondary"
                onClick={() => {
                  if (stepIdx >= maxSteps - 1) setStepIdx(0);
                  setPlaying(p => !p);
                }}
              >
                <FontAwesomeIcon icon={playing ? faPause : faPlay} width="0" />
              </Button>
              <Button
                onClick={() => setStepIdx(s => Math.min(maxSteps - 1, s + 1))}
                disabled={stepIdx >= maxSteps - 1}
              >
                <FontAwesomeIcon icon={faStepForward} width="0" />
              </Button>
              <Button onClick={() => { setPlaying(false); setStepIdx(0); }}>
                <FontAwesomeIcon icon={faRedo} width="0" />
              </Button>
            </ButtonGroup>

            <Box flexGrow={1} minWidth={180} display="flex" alignItems="center" style={{ gap: 12 }}>
              <Typography variant="caption" style={{ whiteSpace: "nowrap", fontWeight: 600 }}>
                Step {stepIdx + 1} / {maxSteps}
              </Typography>
              <Slider
                value={stepIdx}
                min={0}
                max={Math.max(0, maxSteps - 1)}
                step={1}
                color="secondary"
                onChange={(_, v) => setStepIdx(v)}
              />
            </Box>
          </Box>
        </Paper>

        <Grid container spacing={2}>
          {runs.map((entry, idx) => {
            const { plugin, output, fallbackUsed } = entry;
            const localIdx = Math.min(stepIdx, output.steps.length - 1);
            const curStep = output.steps[localIdx];
            const payload = resolveStepPayload(output.steps, localIdx, output.keyframes);
            const isDone = localIdx === output.steps.length - 1;
            const vType = plugin.meta.visualizer;

            return (
              <Grid item xs={12} md={runs.length === 2 ? 6 : 4} key={`${plugin.meta.id}-${idx}`}>
                <Paper variant="outlined" style={{ padding: 12, height: "100%" }}>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                    <Select
                      value={selectedIds[idx] || plugin.meta.id}
                      onChange={e => {
                        const next = [...selectedIds];
                        next[idx] = e.target.value;
                        setSelectedIds(next);
                        setStepIdx(0);
                        setPlaying(false);
                      }}
                      style={{ fontWeight: 700, fontSize: "0.95rem" }}
                    >
                      {peers.map(p => (
                        <MenuItem key={p.meta.id} value={p.meta.id}>
                          {p.meta.name}
                        </MenuItem>
                      ))}
                    </Select>
                    <Chip
                      size="small"
                      color={isDone ? "primary" : "secondary"}
                      label={isDone ? `Finished (${output.steps.length} steps)` : `Step ${localIdx + 1}/${output.steps.length}`}
                    />
                  </Box>

                  {fallbackUsed && (
                    <Typography variant="caption" color="secondary" display="block" gutterBottom>
                      Used preset fallback (input incompatible with this variant).
                    </Typography>
                  )}

                  <Typography variant="caption" color="textSecondary" display="block" style={{ minHeight: 34, marginBottom: 8 }}>
                    {curStep ? curStep.explanation : ""}
                  </Typography>

                  {vType === "array" || vType === "array+recursion" ? (
                    <ArrayVisualizer payload={payload} />
                  ) : vType === "graph" ? (
                    <GraphVisualizer payload={payload} />
                  ) : vType === "flow" ? (
                    <FlowNetworkVisualizer payload={payload} />
                  ) : (
                    <DpTableVisualizer payload={payload} />
                  )}

                  <Box display="flex" flexWrap="wrap" style={{ gap: 6 }} mt={1}>
                    {curStep &&
                      Object.entries(curStep.stats || {}).map(([k, v]) => (
                        <Chip key={k} size="small" variant="outlined" label={`${k}: ${v}`} />
                      ))}
                  </Box>
                </Paper>
              </Grid>
            );
          })}
        </Grid>
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose} color="primary">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};
