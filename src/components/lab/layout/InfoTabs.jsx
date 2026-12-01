import React, { useState } from "react";
import {
  Paper,
  Tabs,
  Tab,
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableRow,
  List,
  ListItem,
  ListItemText,
  Chip,
  makeStyles
} from "@material-ui/core";

const useStyles = makeStyles(theme => ({
  paper: {
    border: `1px solid ${theme.palette.divider}`,
    marginTop: theme.spacing(2)
  },
  content: {
    padding: theme.spacing(2)
  },
  stepList: {
    maxHeight: 280,
    overflowY: "auto"
  },
  activeStepRow: {
    backgroundColor:
      theme.palette.type === "dark" ? "rgba(255, 152, 0, 0.14)" : "rgba(255, 152, 0, 0.12)"
  }
}));

export const InfoTabs = ({
  plugin,
  steps = [],
  currentStepIndex = 0,
  correctnessCheck = null,
  onJumpToStep
}) => {
  const classes = useStyles();
  const [tab, setTab] = useState(0);
  const { meta } = plugin;

  return (
    <Paper className={classes.paper} elevation={1}>
      <Tabs
        value={tab}
        onChange={(_, v) => setTab(v)}
        indicatorColor="secondary"
        textColor="secondary"
        variant="scrollable"
        scrollButtons="auto"
      >
        <Tab label="Overview" />
        <Tab label="Pseudocode" />
        <Tab label="Complexity" />
        <Tab label="Correctness" />
        <Tab label={`Step Log (${steps.length})`} />
      </Tabs>

      <div className={classes.content}>
        {tab === 0 && (
          <Box>
            <Typography variant="body1" gutterBottom>
              {meta.overview}
            </Typography>
            <Box mt={1.5} display="flex" flexWrap="wrap" style={{ gap: 8 }}>
              <Chip size="small" label={`Unit: ${meta.unitLabel}`} />
              <Chip size="small" label={`Strategy: ${meta.strategy}`} color="primary" variant="outlined" />
              {meta.recurrence && (
                <Chip size="small" label={`Recurrence: ${meta.recurrence}`} color="secondary" variant="outlined" />
              )}
            </Box>
          </Box>
        )}

        {tab === 1 && (
          <Box
            component="pre"
            style={{
              margin: 0,
              fontFamily: "'Fira Code', 'Consolas', monospace",
              fontSize: "0.82rem",
              lineHeight: 1.7,
              overflowX: "auto"
            }}
          >
            {(meta.pseudocode || []).map((line, i) => `${String(i + 1).padStart(2, " ")} | ${line}`).join("\n")}
          </Box>
        )}

        {tab === 2 && (
          <Table size="small">
            <TableBody>
              {meta.recurrence && (
                <TableRow>
                  <TableCell><strong>Recurrence Relation</strong></TableCell>
                  <TableCell><code>{meta.recurrence}</code></TableCell>
                </TableRow>
              )}
              <TableRow>
                <TableCell><strong>Best Case Time</strong></TableCell>
                <TableCell><code>{meta.complexity && meta.complexity.best}</code></TableCell>
              </TableRow>
              <TableRow>
                <TableCell><strong>Average Case Time</strong></TableCell>
                <TableCell><code>{meta.complexity && meta.complexity.average}</code></TableCell>
              </TableRow>
              <TableRow>
                <TableCell><strong>Worst Case Time</strong></TableCell>
                <TableCell><code>{meta.complexity && meta.complexity.worst}</code></TableCell>
              </TableRow>
              <TableRow>
                <TableCell><strong>Auxiliary Space</strong></TableCell>
                <TableCell><code>{meta.complexity && meta.complexity.space}</code></TableCell>
              </TableRow>
            </TableBody>
          </Table>
        )}

        {tab === 3 && (
          <Box>
            <Typography variant="subtitle2" gutterBottom style={{ fontWeight: 700 }}>
              Correctness Argument / Loop Invariant
            </Typography>
            <Typography variant="body2" paragraph>
              {meta.correctness}
            </Typography>
            {correctnessCheck && (
              <Chip
                label={`Runtime Check: ${correctnessCheck.passed ? "PASSED" : "FAILED"} — ${correctnessCheck.details}`}
                color={correctnessCheck.passed ? "primary" : "secondary"}
                variant="outlined"
              />
            )}
          </Box>
        )}

        {tab === 4 && (
          <List dense className={classes.stepList}>
            {steps.map((s, idx) => (
              <ListItem
                key={idx}
                button
                className={idx === currentStepIndex ? classes.activeStepRow : ""}
                onClick={() => onJumpToStep && onJumpToStep(idx)}
              >
                <ListItemText
                  primary={`#${idx + 1} [${s.type}] ${s.explanation}`}
                  primaryTypographyProps={{
                    variant: "body2",
                    style: { fontWeight: idx === currentStepIndex ? 700 : 400 }
                  }}
                />
              </ListItem>
            ))}
          </List>
        )}
      </div>
    </Paper>
  );
};
