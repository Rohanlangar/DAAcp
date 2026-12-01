import React from "react";
import { makeStyles } from "@material-ui/styles";
import { Paper, Divider, Button, ButtonGroup, Box, Typography, Switch, Grid } from "@material-ui/core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChartBar, faMap, faColumns } from "@fortawesome/free-solid-svg-icons";
import { useDispatch, useSelector } from "react-redux";
import { MenuHeader } from "./MenuHeader";
import { MenuSolverControls } from "./MenuSolverControls";
import { MenuMetrics } from "./MenuMetrics";
import { MenuPointControls } from "./MenuPointControls";
import { OtherControls } from "./OtherControls";
import { PseudocodeViewer } from "./PseudocodeViewer";
import { ExplanationPanel } from "./ExplanationPanel";
import { StepHistoryControls } from "./StepHistoryControls";
import * as actions from "../store/actions";
import * as selectors from "../store/selectors";

const useStyles = makeStyles(theme => ({
  wrapper: {
    overflowY: "auto",
    flex: "0 0 380px",
    width: "380px",
    padding: theme.spacing(2),
    display: "flex",
    flexDirection: "column",
    flexWrap: "nowrap",
    zIndex: 100,
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
  },
  collapsed: {
    flex: "0 0 0px !important",
    width: "0px !important",
    minWidth: "0px !important",
    padding: "0px !important",
    margin: "0px !important",
    opacity: "0 !important",
    pointerEvents: "none !important",
    border: "none !important"
  },
  benchmarkBtn: {
    margin: "10px 0 6px 0",
    fontWeight: "bold",
    borderRadius: 8,
    padding: "8px 16px"
  },
  [theme.breakpoints.down("sm")]: {
    width: "100%",
    flex: "0 0 auto"
  }
}));

export const Menu = ({
  onStart,
  onPause,
  onUnPause,
  onFullSpeed,
  onStop,
  onStep,
  onRandomizePoints,
  onOpenBenchmark,
  viewMode = "single",
  onToggleViewMode,
  collapsed = false,
  onToggleCollapse
}) => {
  const classes = useStyles();
  const dispatch = useDispatch();
  const showCityLabels = useSelector(selectors.selectShowCityLabels);

  return (
    <Paper className={`${classes.wrapper} ${collapsed ? classes.collapsed : ""}`}>
      <MenuHeader onCollapse={onToggleCollapse} />

      <Box my={1}>
        <Typography variant="caption" color="textSecondary" style={{ fontWeight: 600, display: "block", marginBottom: 4 }}>
          MAP DISPLAY MODE
        </Typography>
        <ButtonGroup fullWidth size="small" variant="outlined" color="primary">
          <Button
            variant={viewMode === "single" ? "contained" : "outlined"}
            onClick={() => onToggleViewMode && onToggleViewMode("single")}
            startIcon={<FontAwesomeIcon icon={faMap} width="0" />}
            style={{ fontWeight: viewMode === "single" ? "bold" : "normal" }}
          >
            Single Map
          </Button>
          <Button
            variant={viewMode === "split" ? "contained" : "outlined"}
            onClick={() => onToggleViewMode && onToggleViewMode("split")}
            startIcon={<FontAwesomeIcon icon={faColumns} width="0" />}
            style={{ fontWeight: viewMode === "split" ? "bold" : "normal" }}
          >
            3-Way Split
          </Button>
        </ButtonGroup>
      </Box>

      <Button
        variant="contained"
        color="secondary"
        fullWidth
        className={classes.benchmarkBtn}
        onClick={onOpenBenchmark}
        startIcon={<FontAwesomeIcon icon={faChartBar} width="0" />}
      >
        Performance Analyzer & Benchmark
      </Button>
      <Divider style={{ margin: "8px 0" }} />
      <MenuMetrics />
      <MenuSolverControls
        onStart={onStart}
        onPause={onPause}
        onUnPause={onUnPause}
        onStop={onStop}
        onStep={onStep} 
        onFullSpeed={onFullSpeed}
      />
      <Divider />
      <MenuPointControls onRandomizePoints={onRandomizePoints} />
      <Divider />
      <Box my={1}>
        <Grid container alignItems="center">
          <Grid item xs={9}>
            <Typography variant="button" color="textSecondary" component="div" style={{ fontSize: "0.75rem" }}>
              Show City Labels
            </Typography>
          </Grid>
          <Grid item xs={3} style={{ textAlign: "right" }}>
            <Switch
              checked={showCityLabels}
              onChange={e => dispatch(actions.setShowCityLabels(e.target.checked))}
              color="secondary"
              size="small"
            />
          </Grid>
        </Grid>
      </Box>
      <Divider />
      <PseudocodeViewer />
      <ExplanationPanel />
      <StepHistoryControls />
      <Divider />
      <OtherControls />
    </Paper>
  );
};
