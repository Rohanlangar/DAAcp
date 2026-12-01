import { createSelector } from "reselect";
import { resolveStepPayload } from "../lab/engine/playbackEngine";

const selectLabRoot = state => state.lab || {};

export const selectLabAlgorithmId = state => selectLabRoot(state).activeAlgorithmId;
export const selectLabInput = state => selectLabRoot(state).input;
export const selectLabSteps = state => selectLabRoot(state).steps || [];
export const selectLabKeyframes = state => selectLabRoot(state).keyframes || null;
export const selectLabStepIndex = state => selectLabRoot(state).currentStepIndex || 0;
export const selectLabResult = state => selectLabRoot(state).result;
export const selectLabCorrectness = state => selectLabRoot(state).correctnessCheck;
export const selectLabTruncated = state => Boolean(selectLabRoot(state).truncated);
export const selectLabTotalGeneratedSteps = state =>
  selectLabRoot(state).totalGeneratedSteps || 0;
export const selectLabComputing = state => Boolean(selectLabRoot(state).computing);
export const selectLabComputeError = state => selectLabRoot(state).computeError || null;
export const selectLabIsPlaying = state => Boolean(selectLabRoot(state).isPlaying);
export const selectLabSpeedMs = state => selectLabRoot(state).speedMs || 500;
export const selectLabSidebarOpen = state =>
  selectLabRoot(state).sidebarOpen !== undefined ? selectLabRoot(state).sidebarOpen : true;
export const selectLabSidebarSearch = state => selectLabRoot(state).sidebarSearch || "";
export const selectLabExpandedUnits = state => selectLabRoot(state).expandedUnits || {};
export const selectLabRecentIds = state => selectLabRoot(state).recentIds || [];
export const selectLabVisitedIds = state => selectLabRoot(state).visitedIds || [];

export const selectLabTotalSteps = createSelector(selectLabSteps, steps => steps.length);

export const selectLabCurrentStep = createSelector(
  selectLabSteps,
  selectLabStepIndex,
  (steps, idx) => (steps.length > 0 ? steps[Math.min(idx, steps.length - 1)] : null)
);

export const selectLabCurrentPayload = createSelector(
  selectLabSteps,
  selectLabStepIndex,
  selectLabKeyframes,
  (steps, idx, keyframes) => resolveStepPayload(steps, idx, keyframes)
);
