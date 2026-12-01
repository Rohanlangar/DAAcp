import React from "react";
import { useSelector } from "react-redux";
import { makeStyles } from "@material-ui/core/styles";
import { 
  Typography, 
  Box, 
  Chip, 
  Table, 
  TableBody, 
  TableCell, 
  TableRow,
  TableHead,
  Paper,
  Divider
} from "@material-ui/core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLightbulb, faQuestionCircle } from "@fortawesome/free-solid-svg-icons";
import * as selectors from "../store/selectors";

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
  content: {
    padding: "8px 12px",
    maxHeight: 350,
    overflowY: "auto"
  },
  section: {
    marginBottom: 10
  },
  phaseChip: {
    marginBottom: 6,
    fontSize: "0.65rem",
    height: 20
  },
  whatBox: {
    padding: "6px 10px",
    borderRadius: 6,
    backgroundColor: theme.palette.type === "dark" ? "rgba(33, 150, 243, 0.12)" : "rgba(33, 150, 243, 0.08)",
    marginBottom: 8
  },
  whyBox: {
    padding: "6px 10px",
    borderRadius: 6,
    backgroundColor: theme.palette.type === "dark" ? "rgba(255, 152, 0, 0.12)" : "rgba(255, 152, 0, 0.08)",
    marginBottom: 8
  },
  table: {
    marginTop: 6,
    fontSize: "0.7rem"
  },
  tableCell: {
    padding: "4px 8px",
    fontSize: "0.7rem"
  },
  chosenRow: {
    backgroundColor: theme.palette.type === "dark" ? "rgba(76, 175, 80, 0.15)" : "rgba(76, 175, 80, 0.1)"
  },
  rejectedRow: {
    backgroundColor: theme.palette.type === "dark" ? "rgba(255, 25, 25, 0.1)" : "rgba(255, 25, 25, 0.06)"
  },
  prunedRow: {
    backgroundColor: theme.palette.type === "dark" ? "rgba(128, 128, 128, 0.15)" : "rgba(128, 128, 128, 0.1)"
  },
  counterBox: {
    display: "flex",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 8
  },
  counter: {
    fontSize: "0.68rem",
    height: 22
  }
}));

export const ExplanationPanel = () => {
  const classes = useStyles();
  const explanation = useSelector(selectors.selectSolverExplanation);
  const running = useSelector(selectors.selectRunning);
  const paused = useSelector(selectors.selectPaused);

  const isActive = running || paused;

  if (!isActive || !explanation) {
    return (
      <div className={classes.wrapper}>
        <div className={classes.header}>
          <Box display="flex" alignItems="center">
            <FontAwesomeIcon icon={faQuestionCircle} style={{ marginRight: 6, opacity: 0.7 }} width="0" />
            <Typography variant="caption" style={{ fontWeight: 700 }}>
              Why This Step?
            </Typography>
          </Box>
        </div>
        <div className={classes.content}>
          <Typography variant="caption" color="textSecondary" style={{ fontStyle: "italic" }}>
            Start solving to see step-by-step explanations
          </Typography>
        </div>
      </div>
    );
  }

  const { 
    stepNumber, 
    phase, 
    what, 
    why, 
    variables, 
    candidates, 
    counters 
  } = explanation;

  const getRowClass = (status) => {
    if (status === "chosen") return classes.chosenRow;
    if (status === "rejected") return classes.rejectedRow;
    if (status === "pruned") return classes.prunedRow;
    return "";
  };

  return (
    <div className={classes.wrapper}>
      <div className={classes.header}>
        <Box display="flex" alignItems="center">
          <FontAwesomeIcon icon={faLightbulb} style={{ marginRight: 6, opacity: 0.7 }} width="0" />
          <Typography variant="caption" style={{ fontWeight: 700 }}>
            Why This Step?
          </Typography>
        </Box>
        {stepNumber !== undefined && (
          <Chip
            size="small"
            label={`Step ${stepNumber}`}
            color="primary"
            style={{ height: 18, fontSize: "0.65rem" }}
          />
        )}
      </div>

      <div className={classes.content}>
        {phase && (
          <div className={classes.section}>
            <Chip
              size="small"
              label={phase}
              color="secondary"
              variant="outlined"
              className={classes.phaseChip}
            />
          </div>
        )}

        {what && (
          <div className={classes.whatBox}>
            <Typography variant="caption" style={{ fontWeight: 600, display: "block", marginBottom: 2 }}>
              What:
            </Typography>
            <Typography variant="caption" color="textSecondary">
              {what}
            </Typography>
          </div>
        )}

        {why && (
          <div className={classes.whyBox}>
            <Typography variant="caption" style={{ fontWeight: 600, display: "block", marginBottom: 2 }}>
              Why:
            </Typography>
            <Typography variant="caption" color="textSecondary">
              {why}
            </Typography>
          </div>
        )}

        {variables && Object.keys(variables).length > 0 && (
          <div className={classes.section}>
            <Typography variant="caption" style={{ fontWeight: 600, marginBottom: 4, display: "block" }}>
              Variables:
            </Typography>
            <Paper variant="outlined" style={{ padding: 6 }}>
              {Object.entries(variables).map(([key, value]) => (
                <Box key={key} display="flex" justifyContent="space-between" mb={0.5}>
                  <Typography variant="caption" color="textSecondary" style={{ fontWeight: 500 }}>
                    {key}:
                  </Typography>
                  <Typography variant="caption" style={{ fontFamily: "monospace" }}>
                    {typeof value === "object" ? JSON.stringify(value) : String(value)}
                  </Typography>
                </Box>
              ))}
            </Paper>
          </div>
        )}

        {candidates && candidates.length > 0 && (
          <div className={classes.section}>
            <Typography variant="caption" style={{ fontWeight: 600, marginBottom: 4, display: "block" }}>
              Candidates Considered:
            </Typography>
            <Table size="small" className={classes.table}>
              <TableHead>
                <TableRow>
                  <TableCell className={classes.tableCell}>Option</TableCell>
                  <TableCell className={classes.tableCell} align="right">Value</TableCell>
                  <TableCell className={classes.tableCell}>Reason</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {candidates.map((candidate, idx) => (
                  <TableRow key={idx} className={getRowClass(candidate.status)}>
                    <TableCell className={classes.tableCell}>{candidate.label}</TableCell>
                    <TableCell className={classes.tableCell} align="right" style={{ fontFamily: "monospace" }}>
                      {typeof candidate.value === "number" ? candidate.value.toFixed(2) : candidate.value}
                    </TableCell>
                    <TableCell className={classes.tableCell} style={{ fontSize: "0.65rem" }}>
                      {candidate.reason}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        {counters && Object.keys(counters).length > 0 && (
          <div className={classes.section}>
            <Divider style={{ margin: "8px 0" }} />
            <Typography variant="caption" style={{ fontWeight: 600, marginBottom: 6, display: "block" }}>
              Algorithm Statistics:
            </Typography>
            <div className={classes.counterBox}>
              {Object.entries(counters).map(([key, value]) => (
                <Chip
                  key={key}
                  size="small"
                  label={`${key}: ${value}`}
                  variant="outlined"
                  className={classes.counter}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
