import React from "react";
import { Paper, Box, Typography, Grid, Chip, makeStyles } from "@material-ui/core";

const useStyles = makeStyles(theme => ({
  paper: {
    padding: theme.spacing(1.5, 2),
    border: `1px solid ${theme.palette.divider}`,
    marginBottom: theme.spacing(1.5)
  },
  varChip: {
    fontFamily: "'Fira Code', 'Consolas', monospace",
    fontSize: "0.78rem",
    margin: theme.spacing(0.4)
  },
  statBox: {
    padding: theme.spacing(0.75, 1.25),
    borderRadius: 6,
    border: `1px solid ${theme.palette.divider}`,
    backgroundColor: theme.palette.type === "dark" ? "#23272e" : "#f8f9fa",
    textAlign: "center"
  }
}));

export const VariablesPanel = ({ variables = {}, stats = {} }) => {
  const classes = useStyles();
  const varEntries = Object.entries(variables || {});
  const statEntries = Object.entries(stats || {});

  return (
    <Paper className={classes.paper} elevation={1}>
      <Grid container spacing={2} alignItems="center">
        <Grid item xs={12} md={6}>
          <Typography
            variant="caption"
            color="textSecondary"
            style={{ fontWeight: 700, display: "block", marginBottom: 4 }}
          >
            LIVE VARIABLES
          </Typography>
          <Box display="flex" flexWrap="wrap">
            {varEntries.length === 0 ? (
              <Typography variant="caption" color="textSecondary">
                —
              </Typography>
            ) : (
              varEntries.map(([k, v]) => (
                <Chip
                  key={k}
                  size="small"
                  variant="outlined"
                  className={classes.varChip}
                  label={`${k} = ${v === undefined || v === null ? "—" : String(v)}`}
                />
              ))
            )}
          </Box>
        </Grid>

        <Grid item xs={12} md={6}>
          <Typography
            variant="caption"
            color="textSecondary"
            style={{ fontWeight: 700, display: "block", marginBottom: 4 }}
          >
            OPERATION COUNTERS
          </Typography>
          <Grid container spacing={1}>
            {statEntries.map(([k, v]) => (
              <Grid item xs={6} sm={3} key={k}>
                <div className={classes.statBox}>
                  <Typography variant="caption" color="textSecondary" display="block">
                    {k}
                  </Typography>
                  <Typography variant="subtitle2" style={{ fontWeight: 700 }}>
                    {v}
                  </Typography>
                </div>
              </Grid>
            ))}
          </Grid>
        </Grid>
      </Grid>
    </Paper>
  );
};
