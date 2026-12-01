import React from "react";
import { Paper, Box, Typography, Chip, makeStyles } from "@material-ui/core";

const ROLE_COLORS = {
  active: "#2979ff",
  comparing: "#ff9800",
  swapping: "#e91e63",
  pivot: "#ffc107",
  found: "#4caf50",
  sorted: "#4caf50",
  pruned: "#f44336",
  discarded: "rgba(140, 140, 140, 0.35)"
};

const useStyles = makeStyles(theme => ({
  paper: {
    padding: theme.spacing(2),
    border: `1px solid ${theme.palette.divider}`,
    marginBottom: theme.spacing(1.5)
  },
  barsContainer: {
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "center",
    height: 170,
    gap: 6,
    padding: "12px 8px 4px",
    overflowX: "auto"
  },
  barCol: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    minWidth: 28,
    flex: "1 1 0",
    maxWidth: 52
  },
  bar: {
    width: "100%",
    borderRadius: "4px 4px 0 0",
    transition: "height 0.18s ease, background-color 0.18s ease",
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "center",
    paddingTop: 3,
    color: "#fff",
    fontWeight: 700,
    fontSize: "0.72rem",
    textShadow: "0 1px 2px rgba(0,0,0,0.6)"
  },
  idxLabel: {
    fontSize: "0.68rem",
    marginTop: 4,
    opacity: 0.75
  },
  pointerBadge: {
    fontSize: "0.64rem",
    fontWeight: 700,
    marginTop: 2,
    color: theme.palette.secondary.main
  },
  legend: {
    display: "flex",
    flexWrap: "wrap",
    gap: 10,
    marginTop: theme.spacing(1),
    paddingTop: theme.spacing(1),
    borderTop: `1px solid ${theme.palette.divider}`
  },
  legendItem: {
    display: "flex",
    alignItems: "center",
    gap: 5,
    fontSize: "0.72rem"
  },
  swatch: {
    width: 11,
    height: 11,
    borderRadius: 3
  }
}));

export const ArrayVisualizer = ({ payload }) => {
  const classes = useStyles();
  if (!payload || !Array.isArray(payload.array)) {
    return null;
  }

  const {
    array,
    roles = {},
    low,
    mid,
    high,
    target,
    range,
    leftBuf,
    rightBuf,
    inversions,
    groups,
    pivotValue
  } = payload;
  const minVal = Math.min(...array, 0);
  const maxVal = Math.max(...array, 1);
  const span = Math.max(maxVal - minVal, 1);

  return (
    <Paper className={classes.paper} elevation={1}>
      <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" mb={1}>
        <Typography variant="subtitle2" style={{ fontWeight: 700 }}>
          Array State Visualization
        </Typography>
        <Box display="flex" style={{ gap: 6 }} flexWrap="wrap">
          {target !== undefined && (
            <Chip size="small" color="secondary" variant="outlined" label={`Target: ${target}`} />
          )}
          {pivotValue !== undefined && (
            <Chip size="small" color="secondary" variant="outlined" label={`Pivot: ${pivotValue}`} />
          )}
          {range && (
            <Chip
              size="small"
              color="primary"
              variant="outlined"
              label={`Subarray: [${range[0]}..${range[1]}]`}
            />
          )}
          {inversions !== undefined && (
            <Chip size="small" variant="outlined" label={`Inversions: ${inversions}`} />
          )}
        </Box>
      </Box>

      <div className={classes.barsContainer}>
        {array.map((val, idx) => {
          const role = roles[idx] || "active";
          const color = ROLE_COLORS[role] || ROLE_COLORS.active;
          const pct = 22 + ((val - minVal) / span) * 78;

          const pointers = [];
          if (low === idx) pointers.push("L");
          if (mid === idx) pointers.push("M");
          if (high === idx) pointers.push("H");

          return (
            <div key={idx} className={classes.barCol}>
              <div
                className={classes.bar}
                style={{
                  height: `${Math.max(24, Math.round((pct / 100) * 135))}px`,
                  backgroundColor: color
                }}
              >
                {val}
              </div>
              <span className={classes.idxLabel}>[{idx}]</span>
              <span className={classes.pointerBadge}>
                {pointers.length > 0 ? pointers.join("/") : "\u00A0"}
              </span>
            </div>
          );
        })}
      </div>

      {(leftBuf || rightBuf || (groups && groups.length > 0)) && (
        <Box display="flex" flexWrap="wrap" style={{ gap: 8 }} mt={1}>
          {leftBuf && (
            <Chip size="small" variant="outlined" label={`Left Buffer: [${leftBuf.join(", ")}]`} />
          )}
          {rightBuf && (
            <Chip size="small" variant="outlined" label={`Right Buffer: [${rightBuf.join(", ")}]`} />
          )}
          {groups &&
            groups.map((grp, idx) => (
              <Chip
                key={idx}
                size="small"
                variant="outlined"
                color="primary"
                label={`Group ${idx + 1}: [${grp.join(", ")}]`}
              />
            ))}
        </Box>
      )}

      <div className={classes.legend}>
        {[
          ["Active Window", ROLE_COLORS.active],
          ["Comparing", ROLE_COLORS.comparing],
          ["Write / Swap", ROLE_COLORS.swapping],
          ["Pivot / Midpoint", ROLE_COLORS.pivot],
          ["Found / Sorted", ROLE_COLORS.found],
          ["Discarded / Inactive", ROLE_COLORS.discarded]
        ].map(([label, color]) => (
          <div key={label} className={classes.legendItem}>
            <span className={classes.swatch} style={{ backgroundColor: color }} />
            <Typography variant="caption" color="textSecondary">
              {label}
            </Typography>
          </div>
        ))}
      </div>
    </Paper>
  );
};
