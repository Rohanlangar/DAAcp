import React from "react";
import { useSelector } from "react-redux";
import { makeStyles } from "@material-ui/core/styles";
import { Typography, Box, Chip } from "@material-ui/core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCode } from "@fortawesome/free-solid-svg-icons";
import * as selectors from "../store/selectors";
import PSEUDOCODE from "../utils/pseudocode";

const useStyles = makeStyles(theme => ({
  wrapper: {
    margin: "8px 0",
    borderRadius: 8,
    overflow: "hidden",
    border: `1px solid ${theme.palette.divider}`,
    backgroundColor: theme.palette.type === "dark" ? "#1a1d23" : "#f8f9fa"
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "6px 12px",
    backgroundColor: theme.palette.type === "dark" ? "#23272e" : "#e9ecef",
    borderBottom: `1px solid ${theme.palette.divider}`
  },
  codeBlock: {
    padding: "6px 0",
    fontFamily: "'Fira Code', 'Consolas', 'Monaco', monospace",
    fontSize: "0.72rem",
    lineHeight: 1.7,
    overflowX: "auto",
    maxHeight: 280,
    overflowY: "auto"
  },
  line: {
    padding: "1px 12px",
    whiteSpace: "pre",
    transition: "background-color 0.15s ease",
    borderLeft: "3px solid transparent"
  },
  activeLine: {
    backgroundColor: theme.palette.type === "dark" ? "rgba(255, 152, 0, 0.18)" : "rgba(255, 152, 0, 0.15)",
    borderLeft: `3px solid ${theme.palette.secondary.main}`,
    fontWeight: 600
  },
  stepMsg: {
    padding: "4px 12px",
    borderTop: `1px solid ${theme.palette.divider}`,
    backgroundColor: theme.palette.type === "dark" ? "rgba(255,152,0,0.08)" : "rgba(255,152,0,0.06)"
  }
}));

export const PseudocodeViewer = () => {
  const classes = useStyles();
  const algorithm = useSelector(selectors.selectAlgorithm);
  const activeLine = useSelector(selectors.selectActiveStepLine);
  const stepMessage = useSelector(selectors.selectActiveStepMessage);
  const running = useSelector(selectors.selectRunning);
  const paused = useSelector(selectors.selectPaused);

  const pseudo = PSEUDOCODE[algorithm];
  if (!pseudo) return null;

  const isActive = running || paused;

  return (
    <div className={classes.wrapper}>
      <div className={classes.header}>
        <Box display="flex" alignItems="center">
          <FontAwesomeIcon icon={faCode} style={{ marginRight: 6, opacity: 0.7 }} width="0" />
          <Typography variant="caption" style={{ fontWeight: 700 }}>
            {pseudo.title}
          </Typography>
        </Box>
        {isActive && activeLine !== null && (
          <Chip
            size="small"
            label={`Line ${activeLine + 1}`}
            color="secondary"
            style={{ height: 18, fontSize: "0.65rem" }}
          />
        )}
      </div>

      <div className={classes.codeBlock}>
        {pseudo.lines.map((line, idx) => (
          <div
            key={idx}
            className={`${classes.line} ${isActive && activeLine === idx ? classes.activeLine : ""}`}
          >
            {"  ".repeat(line.indent)}{line.text}
          </div>
        ))}
      </div>

      {isActive && stepMessage && (
        <div className={classes.stepMsg}>
          <Typography variant="caption" color="textSecondary" style={{ fontStyle: "italic" }}>
            {stepMessage}
          </Typography>
        </div>
      )}
    </div>
  );
};
