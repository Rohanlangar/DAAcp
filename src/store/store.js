import { createStore, applyMiddleware } from "redux";
import thunk from "redux-thunk";
import tspReducer from "./reducer";
import labReducer from "./labReducer";

/**
 * Root reducer preserves all existing top-level TSP state keys untouched
 * while attaching the DAA Algorithm Lab state cleanly under `state.lab`.
 */
const rootReducer = (state, action) => {
  if (!state) {
    return {
      ...tspReducer(undefined, action),
      lab: labReducer(undefined, action)
    };
  }

  const { lab, ...tspState } = state;
  const nextTsp = tspReducer(tspState, action);
  const nextLab = labReducer(lab, action);

  if (nextTsp === tspState && nextLab === lab) {
    return state;
  }

  return {
    ...nextTsp,
    lab: nextLab
  };
};

export default createStore(rootReducer, applyMiddleware(thunk));
