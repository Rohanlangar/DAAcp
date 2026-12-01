import React from "react";
import { Paper, Box, Typography, Chip, makeStyles } from "@material-ui/core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCode, faCommentDots } from "@fortawesome/free-solid-svg-icons";

const useStyles = makeStyles(theme => ({
  paper: {
    border: `1px solid ${theme.palette.divider}`,
    overflow: "hidden",
    height: "100%",
    display: "flex",
    flexDirection: "column"
  },
  header: {
    padding: "8px 14px",
    borderBottom: `1px solid ${theme.palette.divider}`,
    backgroundColor: theme.palette.type === "dark" ? "#23272e" : "#f1f3f5",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between"
  },
  narration: {
    padding: "10px 14px",
    borderBottom: `1px solid ${theme.palette.divider}`,
    backgroundColor:
      theme.palette.type === "dark" ? "rgba(41, 121, 255, 0.12)" : "rgba(41, 121, 255, 0.08)",
    display: "flex",
    alignItems: "flex-start",
    gap: 8
  },
  codeArea: {
    padding: "8px 0",
    fontFamily: "'Fira Code', 'Consolas', 'Monaco', monospace",
    fontSize: "0.78rem",
    lineHeight: 1.75,
    overflowX: "auto",
    flexGrow: 1
  },
  codeLine: {
    padding: "1px 14px",
    whiteSpace: "pre",
    borderLeft: "3px solid transparent",
    transition: "background-color 0.12s ease"
  },
  activeLine: {
    backgroundColor:
      theme.palette.type === "dark" ? "rgba(255, 152, 0, 0.22)" : "rgba(255, 152, 0, 0.18)",
    borderLeft: `3px solid ${theme.palette.secondary.main}`,
    fontWeight: 700
  },
  lineNum: {
    display: "inline-block",
    width: 24,
    opacity: 0.45,
    userSelect: "none"
  }
}));

export const PseudocodePanel = ({ pseudocode = [], activeLine = null, explanation = "" }) => {
  const classes = useStyles();

  return (
    <Paper className={classes.paper} elevation={1}>
      <div className={classes.header}>
        <Box display="flex" alignItems="center">
          <FontAwesomeIcon icon={faCode} style={{ marginRight: 8, opacity: 0.75 }} width="0" />
          <Typography variant="subtitle2" style={{ fontWeight: 700 }}>
            Pseudocode Sync
          </Typography>
        </Box>
        {activeLine !== null && activeLine !== undefined && (
          <Chip
            size="small"
            color="secondary"
            label={`Line ${activeLine + 1}`}
            style={{ height: 20, fontSize: "0.7rem" }}
          />
        )}
      </div>

      <div className={classes.narration}>
        <FontAwesomeIcon
          icon={faCommentDots}
          style={{ marginTop: 3, opacity: 0.8 }}
          width="0"
        />
        <Typography variant="body2" style={{ fontWeight: 500 }}>
          {explanation || "Press Play or Step Forward to trace execution."}
        </Typography>
      </div>

      <div className={classes.codeArea}>
        {pseudocode.map((line, idx) => (
          <div
            key={idx}
            className={`${classes.codeLine} ${activeLine === idx ? classes.activeLine : ""}`}
          >
            <span className={classes.lineNum}>{idx + 1}</span>
            {line}
          </div>
        ))}
      </div>
    </Paper>
  );
};
