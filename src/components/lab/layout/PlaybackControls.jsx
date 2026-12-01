import React, { useEffect } from "react";
import {
  Paper,
  Box,
  ButtonGroup,
  Button,
  Slider,
  Typography,
  Chip,
  Tooltip,
  makeStyles
} from "@material-ui/core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlay,
  faPause,
  faStepBackward,
  faStepForward,
  faRedo,
  faExclamationCircle
} from "@fortawesome/free-solid-svg-icons";

const useStyles = makeStyles(theme => ({
  bar: {
    padding: theme.spacing(1.25, 2),
    marginBottom: theme.spacing(1.5),
    border: `1px solid ${theme.palette.divider}`,
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: theme.spacing(2)
  },
  scrubberWrap: {
    flexGrow: 1,
    minWidth: 180,
    display: "flex",
    alignItems: "center",
    gap: theme.spacing(1.5)
  },
  speedWrap: {
    width: 150,
    display: "flex",
    alignItems: "center",
    gap: theme.spacing(1)
  }
}));

export const PlaybackControls = ({
  isPlaying,
  currentStepIndex,
  totalSteps,
  speedMs,
  truncated,
  onPlayPause,
  onStepBack,
  onStepForward,
  onReset,
  onScrub,
  onSpeedChange
}) => {
  const classes = useStyles();

  // Auto-advance timer while playing
  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = setInterval(() => {
      onStepForward();
    }, speedMs);
    return () => clearInterval(timer);
  }, [isPlaying, speedMs, onStepForward]);

  // Keyboard shortcuts: Space (play/pause), ArrowLeft (back), ArrowRight (forward)
  useEffect(() => {
    const onKeyDown = e => {
      const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : "";
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if (e.code === "Space") {
        e.preventDefault();
        onPlayPause();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        onStepForward();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        onStepBack();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onPlayPause, onStepForward, onStepBack]);

  const maxIdx = Math.max(0, totalSteps - 1);
  // Slider displays speed cleanly from Slow (1200ms) -> Fast (60ms)
  const sliderSpeedValue = 1260 - speedMs;

  return (
    <Paper className={classes.bar} elevation={1}>
      <ButtonGroup variant="outlined" color="secondary" size="small">
        <Tooltip title="Step Back (Left Arrow)">
          <span>
            <Button onClick={onStepBack} disabled={currentStepIndex <= 0}>
              <FontAwesomeIcon icon={faStepBackward} width="0" />
            </Button>
          </span>
        </Tooltip>

        <Tooltip title="Play / Pause (Space)">
          <Button
            variant="contained"
            color="secondary"
            onClick={onPlayPause}
            disabled={totalSteps <= 1}
          >
            <FontAwesomeIcon icon={isPlaying ? faPause : faPlay} width="0" />
          </Button>
        </Tooltip>

        <Tooltip title="Step Forward (Right Arrow)">
          <span>
            <Button onClick={onStepForward} disabled={currentStepIndex >= maxIdx}>
              <FontAwesomeIcon icon={faStepForward} width="0" />
            </Button>
          </span>
        </Tooltip>

        <Tooltip title="Reset to Step 0">
          <span>
            <Button onClick={onReset} disabled={totalSteps === 0}>
              <FontAwesomeIcon icon={faRedo} width="0" />
            </Button>
          </span>
        </Tooltip>
      </ButtonGroup>

      <div className={classes.scrubberWrap}>
        <Typography variant="caption" color="textSecondary" style={{ whiteSpace: "nowrap", fontWeight: 600 }}>
          Step {totalSteps > 0 ? currentStepIndex + 1 : 0} / {totalSteps}
        </Typography>
        <Slider
          value={currentStepIndex}
          min={0}
          max={maxIdx}
          step={1}
          disabled={totalSteps <= 1}
          color="secondary"
          aria-label="Timeline scrubber"
          onChange={(_, val) => onScrub(val)}
        />
      </div>

      <div className={classes.speedWrap}>
        <Typography variant="caption" color="textSecondary" style={{ whiteSpace: "nowrap" }}>
          Speed ({speedMs}ms)
        </Typography>
        <Slider
          value={sliderSpeedValue}
          min={60}
          max={1200}
          step={40}
          color="primary"
          aria-label="Playback speed"
          onChange={(_, val) => onSpeedChange(1260 - val)}
        />
      </div>

      {truncated && (
        <Tooltip title="Trace capped at 20,000 steps to keep browser responsive">
          <Chip
            size="small"
            color="secondary"
            icon={<FontAwesomeIcon icon={faExclamationCircle} width="0" />}
            label="Capped at 20,000 steps"
          />
        </Tooltip>
      )}
    </Paper>
  );
};
