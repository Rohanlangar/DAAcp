import React, {
  useRef,
  useEffect,
  useCallback,
  useState,
  useMemo
} from "react";
import { useSelector, useDispatch } from "react-redux";
import { navigate } from "gatsby";
import { Fab, Tooltip, Button } from "@material-ui/core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBars, faFlask } from "@fortawesome/free-solid-svg-icons";
import {
  AlgorithmModals,
  IntroductionModal,
  Layout,
  MapPlot,
  Menu,
  SEO,
  ThemeToggle,
  CoordinateInput,
  PerformanceAnalyzerModal,
  SplitMapPlot
} from "../components";
import { useSolverWorker, useAlgorithmInfo } from "../hooks";
import * as selectors from "../store/selectors";
import * as actions from "../store/actions";

const IndexPage = () => {
  const mapRef = useRef(null);
  const dispatch = useDispatch();

  const algorithm = useSelector(selectors.selectAlgorithm);
  const algorithmInfo = useAlgorithmInfo();
  const delay = useSelector(selectors.selectDelay);
  const evaluatingDetailLevel = useSelector(
    selectors.selectEvaluatingDetailLevel
  );
  const points = useSelector(selectors.selectPoints);
  const pointCount = useSelector(selectors.selectPointCount);
  const definingPoints = useSelector(selectors.selectDefiningPoints);
  const [benchmarkOpen, setBenchmarkOpen] = useState(false);
  const [viewMode, setViewMode] = useState("single"); // "single" | "split"
  const [menuCollapsed, setMenuCollapsed] = useState(false);

  const solver = useSolverWorker(dispatch, algorithm);

  const onRandomizePoints = useCallback(() => {
    if (!definingPoints) {
      const bounds = mapRef.current.getBounds();
      dispatch(actions.randomizePoints(bounds, pointCount));
    }
  }, [mapRef, dispatch, pointCount, definingPoints]);

  const start = useCallback(() => {
    if (points.length < 2) {
      console.error("Not enough points to start solving.");
      return;
    }

    dispatch(actions.startSolving(points, delay, evaluatingDetailLevel));
    solver.postMessage(
      actions.startSolvingAction(points, delay, evaluatingDetailLevel)
    );
  }, [solver, dispatch, delay, points, evaluatingDetailLevel]);

  const fullSpeed = useCallback(() => {
    dispatch(actions.goFullSpeed());
    solver.postMessage(actions.goFullSpeed());
  }, [solver, dispatch]);

  const pause = useCallback(() => {
    dispatch(actions.pause());
    solver.postMessage(actions.pause());
  }, [solver, dispatch]);

  const unpause = useCallback(() => {
    dispatch(actions.unpause());
    solver.postMessage(actions.unpause());
  }, [solver, dispatch]);

  const stop = useCallback(() => {
    dispatch(actions.stopSolving());
    solver.terminate();
  }, [solver, dispatch]);

  const step = useCallback(() => {
    dispatch(actions.stepSolving());
     solver.postMessage(actions.stepSolving());
   }, [solver, dispatch]);


  useEffect(() => {
    solver.postMessage(actions.setDelay(delay));
  }, [delay, solver]);

  useEffect(() => {
    solver.postMessage(actions.setEvaluatingDetailLevel(evaluatingDetailLevel));
  }, [evaluatingDetailLevel, solver]);

  const algTitle = useMemo(() => {
    const alg = algorithmInfo.find(alg => alg.solverKey === algorithm);
    return alg.friendlyName;
  }, [algorithm, algorithmInfo]);

  return (
    <Layout>
      <SEO subtitle={algTitle} />
      <IntroductionModal />
      <AlgorithmModals />
      <PerformanceAnalyzerModal
        open={benchmarkOpen}
        onClose={() => setBenchmarkOpen(false)}
      />
      <Tooltip title="Open DAA Algorithm Lab">
        <Button
          size="small"
          variant="contained"
          color="secondary"
          onClick={() => navigate("/lab")}
          startIcon={<FontAwesomeIcon icon={faFlask} width="0" />}
          style={{
            position: "fixed",
            top: 12,
            right: viewMode === "split" ? 175 : 16,
            zIndex: 1150,
            borderRadius: 18,
            fontWeight: 700,
            boxShadow: "0 3px 10px rgba(0,0,0,0.4)"
          }}
        >
          DAA Lab
        </Button>
      </Tooltip>
      {menuCollapsed && (
        <Tooltip title="Expand Sidebar Controls" placement="right">
          <Fab
            size="small"
            color="secondary"
            onClick={() => setMenuCollapsed(false)}
            style={{
              position: "fixed",
              top: 14,
              left: 14,
              zIndex: 1100,
              boxShadow: "0 4px 14px rgba(0,0,0,0.5)"
            }}
          >
            <FontAwesomeIcon icon={faBars} width="0" />
          </Fab>
        </Tooltip>
      )}
      <Menu
        onStart={start}
        onPause={pause}
        onUnPause={unpause}
        onFullSpeed={fullSpeed}
        onStop={stop}
        onStep={step}
        onRandomizePoints={onRandomizePoints}
        onOpenBenchmark={() => setBenchmarkOpen(true)}
        viewMode={viewMode}
        onToggleViewMode={setViewMode}
        collapsed={menuCollapsed}
        onToggleCollapse={() => setMenuCollapsed(c => !c)}
      />
      {viewMode === "split" ? (
        <SplitMapPlot />
      ) : (
        <MapPlot ref={mapRef} />
      )}
    </Layout>
  );
};

export default IndexPage;
