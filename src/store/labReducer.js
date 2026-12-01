import * as actions from "./labActions";

const STORAGE_EXPANDED_KEY = "daa-lab-expanded-units";
const STORAGE_RECENT_KEY = "daa-lab-recent";
const STORAGE_VISITED_KEY = "daa-lab-visited";

const safeReadJson = (key, fallback) => {
  if (typeof window === "undefined" || !window.localStorage) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
};

const safeWriteJson = (key, value) => {
  if (typeof window === "undefined" || !window.localStorage) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    // Ignore storage quota errors
  }
};

const initialLabState = {
  activeAlgorithmId: null,
  input: null,
  steps: [],
  keyframes: null,
  currentStepIndex: 0,
  result: null,
  correctnessCheck: null,
  truncated: false,
  totalGeneratedSteps: 0,
  computing: false,
  computeError: null,
  isPlaying: false,
  speedMs: 500,
  sidebarOpen: true,
  sidebarSearch: "",
  expandedUnits: safeReadJson(STORAGE_EXPANDED_KEY, { unit1: true, unit2: true }),
  recentIds: safeReadJson(STORAGE_RECENT_KEY, []),
  visitedIds: safeReadJson(STORAGE_VISITED_KEY, [])
};

const labReducer = (state = initialLabState, action) => {
  switch (action.type) {
    case actions.LAB_SELECT_ALGORITHM:
      return {
        ...state,
        activeAlgorithmId: action.algorithmId,
        input: action.input,
        steps: [],
        keyframes: null,
        currentStepIndex: 0,
        result: null,
        correctnessCheck: null,
        truncated: false,
        totalGeneratedSteps: 0,
        computeError: null,
        isPlaying: false
      };

    case actions.LAB_SET_INPUT:
      return {
        ...state,
        input: action.input,
        computeError: null,
        isPlaying: false
      };

    case actions.LAB_RUN_START:
      return {
        ...state,
        input: action.input,
        computing: true,
        computeError: null,
        isPlaying: false
      };

    case actions.LAB_RUN_SUCCESS: {
      const { output, autoPlay } = action;
      return {
        ...state,
        computing: false,
        computeError: null,
        steps: output.steps || [],
        keyframes: output.keyframes || null,
        currentStepIndex: 0,
        result: output.result,
        correctnessCheck: output.correctnessCheck,
        truncated: Boolean(output.truncated),
        totalGeneratedSteps: output.totalGeneratedSteps || (output.steps ? output.steps.length : 0),
        isPlaying: Boolean(autoPlay && output.steps && output.steps.length > 1)
      };
    }

    case actions.LAB_RUN_ERROR:
      return {
        ...state,
        computing: false,
        computeError: action.error,
        isPlaying: false
      };

    case actions.LAB_SET_PLAYING: {
      const maxIdx = Math.max(0, state.steps.length - 1);
      // If user hits play while already at the final step, restart from step 0
      const nextIdx =
        action.isPlaying && state.currentStepIndex >= maxIdx ? 0 : state.currentStepIndex;
      return {
        ...state,
        isPlaying: action.isPlaying && state.steps.length > 1,
        currentStepIndex: nextIdx
      };
    }

    case actions.LAB_SET_STEP_INDEX: {
      const maxIdx = Math.max(0, state.steps.length - 1);
      const clamped = Math.max(0, Math.min(action.index, maxIdx));
      return {
        ...state,
        currentStepIndex: clamped,
        isPlaying: clamped >= maxIdx ? false : state.isPlaying
      };
    }

    case actions.LAB_STEP_FORWARD: {
      const maxIdx = Math.max(0, state.steps.length - 1);
      const next = Math.min(state.currentStepIndex + 1, maxIdx);
      return {
        ...state,
        currentStepIndex: next,
        isPlaying: next >= maxIdx ? false : state.isPlaying
      };
    }

    case actions.LAB_STEP_BACKWARD:
      return {
        ...state,
        currentStepIndex: Math.max(0, state.currentStepIndex - 1),
        isPlaying: false
      };

    case actions.LAB_RESET_PLAYBACK:
      return {
        ...state,
        currentStepIndex: 0,
        isPlaying: false
      };

    case actions.LAB_SET_SPEED:
      return {
        ...state,
        speedMs: action.speedMs
      };

    case actions.LAB_TOGGLE_UNIT: {
      const nextExpanded = {
        ...state.expandedUnits,
        [action.unitId]: !state.expandedUnits[action.unitId]
      };
      safeWriteJson(STORAGE_EXPANDED_KEY, nextExpanded);
      return {
        ...state,
        expandedUnits: nextExpanded
      };
    }

    case actions.LAB_SET_SIDEBAR_SEARCH:
      return {
        ...state,
        sidebarSearch: action.search
      };

    case actions.LAB_SET_SIDEBAR_OPEN:
      return {
        ...state,
        sidebarOpen: action.open
      };

    case actions.LAB_RECORD_VISIT: {
      if (!action.algorithmId) return state;
      const nextRecent = [
        action.algorithmId,
        ...state.recentIds.filter(id => id !== action.algorithmId)
      ].slice(0, 6);
      const nextVisited = state.visitedIds.includes(action.algorithmId)
        ? state.visitedIds
        : [...state.visitedIds, action.algorithmId];

      safeWriteJson(STORAGE_RECENT_KEY, nextRecent);
      safeWriteJson(STORAGE_VISITED_KEY, nextVisited);

      return {
        ...state,
        recentIds: nextRecent,
        visitedIds: nextVisited
      };
    }

    default:
      return state;
  }
};

export default labReducer;
