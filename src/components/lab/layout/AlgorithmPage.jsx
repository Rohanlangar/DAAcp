import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { navigate } from "gatsby";
import {
  Box,
  Typography,
  Chip,
  Grid,
  Paper,
  Button,
  Tooltip,
  LinearProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  makeStyles
} from "@material-ui/core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheckCircle, faExclamationTriangle, faColumns, faCalculator, faMapMarkedAlt } from "@fortawesome/free-solid-svg-icons";
import {
  loadLabAlgorithm,
  runLabAlgorithm,
  setLabPlaying,
  stepLabBackward,
  stepLabForward,
  resetLabPlayback,
  setLabStepIndex,
  setLabSpeed
} from "../../../store/labActions";
import {
  selectLabAlgorithmId,
  selectLabInput,
  selectLabSteps,
  selectLabStepIndex,
  selectLabTotalSteps,
  selectLabCurrentStep,
  selectLabCurrentPayload,
  selectLabResult,
  selectLabCorrectness,
  selectLabTruncated,
  selectLabComputing,
  selectLabComputeError,
  selectLabIsPlaying,
  selectLabSpeedMs
} from "../../../store/labSelectors";
import { InputPanel } from "./InputPanel";
import { PlaybackControls } from "./PlaybackControls";
import { PseudocodePanel } from "./PseudocodePanel";
import { VariablesPanel } from "./VariablesPanel";
import { InfoTabs } from "./InfoTabs";
import { CompareDialog } from "./CompareDialog";
import { getSameProblemPlugins } from "../../../lab/registry/algorithmRegistry";
import {
  ArrayVisualizer,
  RecursionTreeVisualizer,
  DpTableVisualizer,
  GraphVisualizer,
  FlowNetworkVisualizer,
  BoardVisualizer,
  TreeVisualizer,
  Plane2DVisualizer,
  LogicVisualizer,
  PlotVisualizer
} from "../visualizers";

const useStyles = makeStyles(theme => ({
  headerRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    flexWrap: "wrap",
    gap: theme.spacing(1.5),
    marginBottom: theme.spacing(2)
  },
  resultBanner: {
    padding: theme.spacing(1.5, 2),
    marginBottom: theme.spacing(1.5),
    border: "1px solid #4caf50",
    backgroundColor:
      theme.palette.type === "dark" ? "rgba(76, 175, 80, 0.14)" : "rgba(76, 175, 80, 0.09)",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8
  }
}));

const explainRecurrence = rec => {
  if (!rec) return null;
  if (rec.includes("2T(n/2) + Θ(n)")) {
    return {
      a: 2,
      b: 2,
      fn: "Θ(n)",
      crit: "n^(log₂ 2) = n¹",
      caseLabel: "Master Theorem Case 2",
      solution: "Θ(n log n)",
      reason: "f(n) = Θ(n) matches n^(log_b a) = n¹, so T(n) = Θ(n^(log_b a) · log n) = Θ(n log n)."
    };
  }
  if (rec.includes("T(n/2) + Θ(1)")) {
    return {
      a: 1,
      b: 2,
      fn: "Θ(1)",
      crit: "n^(log₂ 1) = n⁰ = 1",
      caseLabel: "Master Theorem Case 2",
      solution: "Θ(log n)",
      reason: "f(n) = Θ(1) matches n^(log₂ 1) = 1, so T(n) = Θ(log n)."
    };
  }
  if (rec.includes("3T(n/2) + Θ(n)")) {
    return {
      a: 3,
      b: 2,
      fn: "Θ(n)",
      crit: "n^(log₂ 3) ≈ n^1.585",
      caseLabel: "Master Theorem Case 1",
      solution: "Θ(n^1.585)",
      reason: "f(n) = Θ(n) is polynomially smaller than n^(log₂ 3) ≈ n^1.585, so leaf work dominates: Θ(n^(log₂ 3))."
    };
  }
  return {
    a: "—",
    b: "—",
    fn: rec,
    crit: "Non-Master / Akra-Bazzi or Substitution",
    caseLabel: "Recurrence Analysis",
    solution: "See Complexity Tab",
    reason: `Recurrence ${rec} is analyzed via recursion-tree / substitution method rather than standard T(n) = aT(n/b) + f(n).`
  };
};

export const AlgorithmPage = ({ plugin }) => {
  const classes = useStyles();
  const dispatch = useDispatch();
  const [mtOpen, setMtOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);

  const activeId = useSelector(selectLabAlgorithmId);
  const currentInput = useSelector(selectLabInput);
  const steps = useSelector(selectLabSteps);
  const stepIndex = useSelector(selectLabStepIndex);
  const totalSteps = useSelector(selectLabTotalSteps);
  const currentStep = useSelector(selectLabCurrentStep);
  const currentPayload = useSelector(selectLabCurrentPayload);
  const result = useSelector(selectLabResult);
  const correctnessCheck = useSelector(selectLabCorrectness);
  const truncated = useSelector(selectLabTruncated);
  const computing = useSelector(selectLabComputing);
  const computeError = useSelector(selectLabComputeError);
  const isPlaying = useSelector(selectLabIsPlaying);
  const speedMs = useSelector(selectLabSpeedMs);

  const pluginId = plugin && plugin.meta ? plugin.meta.id : null;

  useEffect(() => {
    if (pluginId && activeId !== pluginId) {
      dispatch(loadLabAlgorithm(pluginId));
    }
  }, [pluginId, activeId, dispatch]);

  if (!plugin) {
    return (
      <Typography variant="h6" color="error">
        Algorithm plugin not found.
      </Typography>
    );
  }

  const { meta } = plugin;
  const isFinished = totalSteps > 0 && stepIndex >= totalSteps - 1;

  const renderVisualizer = () => {
    const type = meta.visualizer || "array";
    return (
      <>
        {(type === "array" || type === "array+recursion") && (
          <ArrayVisualizer payload={currentPayload} />
        )}
        {(type === "board" || type === "board+recursion") && (
          <BoardVisualizer payload={currentPayload} />
        )}
        {type === "dp-table" && <DpTableVisualizer payload={currentPayload} />}
        {type === "graph" && <GraphVisualizer payload={currentPayload} />}
        {type === "flow" && <FlowNetworkVisualizer payload={currentPayload} />}
        {type === "tree" && <TreeVisualizer payload={currentPayload} />}
        {type === "plane2d" && <Plane2DVisualizer payload={currentPayload} />}
        {type === "logic" && <LogicVisualizer payload={currentPayload} />}
        {type === "plot" && <PlotVisualizer payload={currentPayload} />}
        {currentStep &&
          (type === "recursion" ||
            type === "array+recursion" ||
            type === "board+recursion" ||
            Boolean(currentStep.recursionTree)) && (
            <RecursionTreeVisualizer
              callStack={currentStep.callStack || []}
              recursionTree={currentStep.recursionTree || null}
            />
          )}
      </>
    );
  };

  return (
    <Box>
      <div className={classes.headerRow}>
        <Box>
          <Box display="flex" alignItems="center" flexWrap="wrap" style={{ gap: 8 }} mb={0.5}>
            <Typography variant="h5" style={{ fontWeight: 700 }}>
              {meta.name}
            </Typography>
            <Chip size="small" color="primary" label={meta.unitLabel} />
            <Chip size="small" color="secondary" variant="outlined" label={meta.strategy} />
            {meta.recurrence && (
              <Chip size="small" variant="outlined" label={meta.recurrence} />
            )}
          </Box>
          <Typography variant="body2" color="textSecondary">
            {meta.overview}
          </Typography>
        </Box>

        <Box display="flex" style={{ gap: 8 }} flexWrap="wrap">
          {meta.tspLinked && (
            <Button
              variant="outlined"
              color="primary"
              size="small"
              onClick={() => navigate("/")}
              startIcon={<FontAwesomeIcon icon={faMapMarkedAlt} width="0" />}
            >
              Syllabus-Linked: Open in TSP Lab
            </Button>
          )}
          {meta.recurrence && (
            <Button
              variant="outlined"
              color="primary"
              size="small"
              onClick={() => setMtOpen(true)}
              startIcon={<FontAwesomeIcon icon={faCalculator} width="0" />}
            >
              Solve with Master Theorem
            </Button>
          )}
          {(() => {
            const peerCount = getSameProblemPlugins(meta.problemType).length;
            return (
              <Tooltip
                title={
                  peerCount >= 2
                    ? "Compare algorithms solving the same problem side by side"
                    : "Only 1 algorithm registered for this problem type"
                }
              >
                <span>
                  <Button
                    variant="outlined"
                    size="small"
                    color="secondary"
                    disabled={peerCount < 2}
                    onClick={() => setCompareOpen(true)}
                    startIcon={<FontAwesomeIcon icon={faColumns} width="0" />}
                  >
                    {peerCount >= 2 ? `Compare (${peerCount})` : "Compare"}
                  </Button>
                </span>
              </Tooltip>
            );
          })()}
        </Box>
      </div>

      <CompareDialog
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        primaryPlugin={plugin}
        currentInput={currentInput}
      />

      {meta.recurrence && (
        <Dialog open={mtOpen} onClose={() => setMtOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Master Theorem Breakdown — {meta.name}</DialogTitle>
          <DialogContent dividers>
            {(() => {
              const mt = explainRecurrence(meta.recurrence);
              return (
                <Box>
                  <Typography variant="subtitle2" gutterBottom>
                    Recurrence: <code>{meta.recurrence}</code>
                  </Typography>
                  <Typography variant="body2" gutterBottom>
                    <strong>Parameters:</strong> a = {mt.a}, b = {mt.b}, f(n) = {mt.fn}
                  </Typography>
                  <Typography variant="body2" gutterBottom>
                    <strong>Critical Polynomial:</strong> {mt.crit}
                  </Typography>
                  <Box my={1.5}>
                    <Chip color="secondary" label={`${mt.caseLabel}: T(n) = ${mt.solution}`} />
                  </Box>
                  <Typography variant="body2" color="textSecondary">
                    {mt.reason}
                  </Typography>
                </Box>
              );
            })()}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setMtOpen(false)} color="primary">
              Close
            </Button>
          </DialogActions>
        </Dialog>
      )}

      {computing && <LinearProgress color="secondary" style={{ marginBottom: 12 }} />}

      <InputPanel
        plugin={plugin}
        currentInput={currentInput}
        computeError={computeError}
        onApplyInput={(nextInput, autoPlay) =>
          dispatch(runLabAlgorithm(meta.id, nextInput, autoPlay))
        }
      />

      <PlaybackControls
        isPlaying={isPlaying}
        currentStepIndex={stepIndex}
        totalSteps={totalSteps}
        speedMs={speedMs}
        truncated={truncated}
        onPlayPause={() => dispatch(setLabPlaying(!isPlaying))}
        onStepBack={() => dispatch(stepLabBackward())}
        onStepForward={() => dispatch(stepLabForward())}
        onReset={() => dispatch(resetLabPlayback())}
        onScrub={idx => dispatch(setLabStepIndex(idx))}
        onSpeedChange={ms => dispatch(setLabSpeed(ms))}
      />

      {isFinished && result && (
        <Paper className={classes.resultBanner} elevation={0}>
          <Box display="flex" alignItems="center" style={{ gap: 10 }}>
            <FontAwesomeIcon
              icon={
                correctnessCheck && !correctnessCheck.passed
                  ? faExclamationTriangle
                  : faCheckCircle
              }
              style={{
                color: correctnessCheck && !correctnessCheck.passed ? "#f44336" : "#4caf50",
                fontSize: "1.2rem"
              }}
              width="0"
            />
            <Box>
              <Typography variant="subtitle2" style={{ fontWeight: 700 }}>
                Final Result:{" "}
                {result.sortedArray
                  ? `[${result.sortedArray.join(", ")}]`
                  : result.foundIndex !== undefined
                  ? result.foundIndex !== -1
                    ? `Found target ${result.target} at index ${result.foundIndex}`
                    : `Target ${result.target} not found (-1)`
                  : JSON.stringify(result)}
              </Typography>
              {correctnessCheck && (
                <Typography variant="caption" color="textSecondary">
                  Correctness Check ({correctnessCheck.passed ? "PASSED" : "FAILED"}):{" "}
                  {correctnessCheck.details}
                </Typography>
              )}
            </Box>
          </Box>
        </Paper>
      )}

      <Grid container spacing={2}>
        <Grid item xs={12} lg={8}>
          {renderVisualizer()}
          <VariablesPanel
            variables={currentStep ? currentStep.variables : {}}
            stats={currentStep ? currentStep.stats : {}}
          />
        </Grid>

        <Grid item xs={12} lg={4}>
          <PseudocodePanel
            pseudocode={meta.pseudocode}
            activeLine={currentStep ? currentStep.pseudocodeLine : null}
            explanation={currentStep ? currentStep.explanation : ""}
          />
        </Grid>
      </Grid>

      <InfoTabs
        plugin={plugin}
        steps={steps}
        currentStepIndex={stepIndex}
        correctnessCheck={correctnessCheck}
        onJumpToStep={idx => dispatch(setLabStepIndex(idx))}
      />
    </Box>
  );
};
