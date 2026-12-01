import { getPluginById } from "../lab/registry/algorithmRegistry";
import { runPluginSimulation, terminateHeavyWorker } from "../lab/engine/stepWorkerHost";

export const LAB_SELECT_ALGORITHM = "LAB_SELECT_ALGORITHM";
export const LAB_SET_INPUT = "LAB_SET_INPUT";
export const LAB_RUN_START = "LAB_RUN_START";
export const LAB_RUN_SUCCESS = "LAB_RUN_SUCCESS";
export const LAB_RUN_ERROR = "LAB_RUN_ERROR";
export const LAB_SET_PLAYING = "LAB_SET_PLAYING";
export const LAB_SET_STEP_INDEX = "LAB_SET_STEP_INDEX";
export const LAB_STEP_FORWARD = "LAB_STEP_FORWARD";
export const LAB_STEP_BACKWARD = "LAB_STEP_BACKWARD";
export const LAB_RESET_PLAYBACK = "LAB_RESET_PLAYBACK";
export const LAB_SET_SPEED = "LAB_SET_SPEED";
export const LAB_TOGGLE_UNIT = "LAB_TOGGLE_UNIT";
export const LAB_SET_SIDEBAR_SEARCH = "LAB_SET_SIDEBAR_SEARCH";
export const LAB_SET_SIDEBAR_OPEN = "LAB_SET_SIDEBAR_OPEN";
export const LAB_RECORD_VISIT = "LAB_RECORD_VISIT";

export const setLabInput = input => ({
  type: LAB_SET_INPUT,
  input
});

export const setLabPlaying = isPlaying => ({
  type: LAB_SET_PLAYING,
  isPlaying
});

export const setLabStepIndex = index => ({
  type: LAB_SET_STEP_INDEX,
  index
});

export const stepLabForward = () => ({
  type: LAB_STEP_FORWARD
});

export const stepLabBackward = () => ({
  type: LAB_STEP_BACKWARD
});

export const resetLabPlayback = () => ({
  type: LAB_RESET_PLAYBACK
});

export const setLabSpeed = speedMs => ({
  type: LAB_SET_SPEED,
  speedMs
});

export const toggleLabUnit = unitId => ({
  type: LAB_TOGGLE_UNIT,
  unitId
});

export const setLabSidebarSearch = search => ({
  type: LAB_SET_SIDEBAR_SEARCH,
  search
});

export const setLabSidebarOpen = open => ({
  type: LAB_SET_SIDEBAR_OPEN,
  open
});

export const recordLabVisit = algorithmId => ({
  type: LAB_RECORD_VISIT,
  algorithmId
});

/**
 * Loads an algorithm plugin, prepares its initial input (from default preset or generator),
 * and immediately builds its initial step trace so the student sees live steps right away.
 */
export const loadLabAlgorithm = (algorithmId, customInitialInput = null) => async dispatch => {
  const plugin = getPluginById(algorithmId);
  if (!plugin) return;

  terminateHeavyWorker();
  const initialInput =
    customInitialInput ||
    (plugin.meta.presets && plugin.meta.presets[0]
      ? plugin.meta.presets[0].input
      : plugin.generateInput({ size: plugin.meta.defaultSize || 8 }));

  dispatch({
    type: LAB_SELECT_ALGORITHM,
    algorithmId,
    input: initialInput
  });
  dispatch(recordLabVisit(algorithmId));
  await dispatch(runLabAlgorithm(algorithmId, initialInput));
};

/**
 * Executes `plugin.run(input)` (synchronously for light plugins, or via Web Worker
 * when `plugin.meta.heavy === true`) and populates the full step-history trace.
 */
export const runLabAlgorithm = (algorithmId, inputOverride = null, autoPlay = false) => async (
  dispatch,
  getState
) => {
  const state = getState();
  const lab = state.lab || {};
  const id = algorithmId || lab.activeAlgorithmId;
  const plugin = getPluginById(id);
  if (!plugin) return;

  const input = inputOverride !== null ? inputOverride : lab.input;
  const validation = plugin.validateInput ? plugin.validateInput(input) : { valid: true, normalized: input };

  if (!validation.valid) {
    dispatch({
      type: LAB_RUN_ERROR,
      error: validation.error || "Invalid input."
    });
    return;
  }

  const normalizedInput = validation.normalized || input;
  dispatch({ type: LAB_RUN_START, input: normalizedInput });

  try {
    const output = await runPluginSimulation(plugin, normalizedInput);
    dispatch({
      type: LAB_RUN_SUCCESS,
      output,
      autoPlay
    });
  } catch (err) {
    dispatch({
      type: LAB_RUN_ERROR,
      error: (err && err.message) || "Failed to execute simulation."
    });
  }
};
