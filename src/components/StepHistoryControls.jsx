import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { makeStyles } from "@material-ui/core/styles";
import { 
  Typography, 
  Box, 
  IconButton, 
  Slider,
  Tooltip,
  Chip
} from "@material-ui/core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { 
  faStepBackward, 
  faStepForward,
  faHistory
} from "@fortawesome/free-solid-svg-icons";
import * as actions from "../store/actions";
import * as selectors from "../store/selectors";

const useStyles = makeStyles(theme => ({
  wrapper: {
    margin: "8px 0",
    padding: "8px 12px",
    borderRadius: 8,
    border: `1px solid ${theme.palette.divider}`,
    backgroundColor: theme.palette.type === "dark" ? "#1a1d23" : "#f8f9fa"
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8
  },
  controls: {
    display: "flex",
    alignItems: "center",
    gap: 8
  },
  slider: {
    marginTop: 4
  }
}));

export const StepHistoryControls = () => {
  const classes = useStyles();
  const dispatch = useDispatch();
  
  const stepHistory = useSelector(selectors.selectStepHistory);
  const historyIndex = useSelector(selectors.selectHistoryIndex);
  const running = useSelector(selectors.selectRunning);
  const paused = useSelector(selectors.selectPaused);

  const hasHistory = stepHistory.length > 0;
  const isActive = running || paused;
  
  const handleStepBack = () => {
    if (historyIndex > 0) {
      dispatch(actions.setHistoryIndex(historyIndex - 1));
    }
  };

  const handleStepForward = () => {
    if (historyIndex < stepHistory.length - 1) {
      dispatch(actions.setHistoryIndex(historyIndex + 1));
    }
  };

  const handleSliderChange = (_, newValue) => {
    dispatch(actions.setHistoryIndex(newValue));
  };

  if (!hasHistory && !isActive) {
    return null;
  }

  const atStart = historyIndex <= 0;
  const atEnd = historyIndex >= stepHistory.length - 1;
  const capReached = stepHistory.length >= 20000;

  return (
    <div className={classes.wrapper}>
      <div className={classes.header}>
        <Box display="flex" alignItems="center">
          <FontAwesomeIcon icon={faHistory} style={{ marginRight: 6, opacity: 0.7 }} width="0" />
          <Typography variant="caption" style={{ fontWeight: 700 }}>
            Step History
          </Typography>
        </Box>
        <Box display="flex" alignItems="center" gap={1}>
          <Typography variant="caption" color="textSecondary" style={{ fontSize: "0.68rem" }}>
            {historyIndex + 1} / {stepHistory.length}
          </Typography>
          {capReached && (
            <Chip 
              size="small" 
              label="History cap reached" 
              color="secondary" 
              style={{ height: 18, fontSize: "0.6rem" }}
            />
          )}
        </Box>
      </div>

      <div className={classes.controls}>
        <Tooltip title="Step Back">
          <span>
            <IconButton 
              size="small" 
              onClick={handleStepBack}
              disabled={atStart || running}
            >
              <FontAwesomeIcon icon={faStepBackward} size="xs" />
            </IconButton>
          </span>
        </Tooltip>

        <Box flexGrow={1} px={1}>
          <Slider
            value={historyIndex}
            min={0}
            max={Math.max(0, stepHistory.length - 1)}
            onChange={handleSliderChange}
            disabled={!hasHistory || running}
            className={classes.slider}
            valueLabelDisplay="auto"
            size="small"
          />
        </Box>

        <Tooltip title="Step Forward">
          <span>
            <IconButton 
              size="small" 
              onClick={handleStepForward}
              disabled={atEnd || running}
            >
              <FontAwesomeIcon icon={faStepForward} size="xs" />
            </IconButton>
          </span>
        </Tooltip>
      </div>
    </div>
  );
};
