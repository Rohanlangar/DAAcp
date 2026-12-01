import React, { useRef, useState, useEffect } from "react";
import { Paper, Box, Typography, Chip, makeStyles } from "@material-ui/core";
import {
  XYPlot,
  LineSeries,
  MarkSeries,
  VerticalBarSeries,
  XAxis,
  YAxis,
  HorizontalGridLines,
  DiscreteColorLegend
} from "react-vis";

const useStyles = makeStyles(theme => ({
  paper: {
    padding: theme.spacing(2),
    border: `1px solid ${theme.palette.divider}`,
    marginBottom: theme.spacing(1.5)
  },
  chartBox: {
    overflowX: "auto"
  }
}));

export const PlotVisualizer = ({ payload }) => {
  const classes = useStyles();
  const containerRef = useRef(null);
  const [chartWidth, setChartWidth] = useState(560);

  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        const w = containerRef.current.clientWidth;
        if (w > 120) setChartWidth(Math.max(260, Math.min(w - 16, 640)));
      }
    };
    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  if (!payload || !Array.isArray(payload.series) || payload.series.length === 0) {
    return null;
  }

  const {
    title = "Asymptotic & Empirical Plot",
    series = [],
    markers = [],
    summaryStats = []
  } = payload;

  const isBrowser = typeof window !== "undefined";

  return (
    <Paper className={classes.paper} elevation={1}>
      <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" mb={1}>
        <Typography variant="subtitle2" style={{ fontWeight: 700 }}>
          {title}
        </Typography>
        <Box display="flex" flexWrap="wrap" style={{ gap: 6 }}>
          {markers.map((m, i) => (
            <Chip key={i} size="small" color="secondary" variant="outlined" label={m.label} />
          ))}
          {summaryStats.map((s, i) => (
            <Chip key={i} size="small" color="primary" variant="outlined" label={`${s.label}: ${s.value}`} />
          ))}
        </Box>
      </Box>

      {isBrowser ? (
        <div className={classes.chartBox} ref={containerRef}>
          <DiscreteColorLegend
            orientation="horizontal"
            items={series.map(s => ({ title: s.label, color: s.color || "#2979ff" }))}
          />
          <XYPlot width={chartWidth} height={270} margin={{ left: 55, right: 20, top: 15, bottom: 40 }}>
            <HorizontalGridLines />
            <XAxis />
            <YAxis />
            {series.map(s => {
              if (s.type === "bar") {
                return <VerticalBarSeries key={s.id} data={s.data} color={s.color || "#2979ff"} />;
              }
              if (s.type === "scatter") {
                return <MarkSeries key={s.id} data={s.data} color={s.color || "#ff9800"} />;
              }
              return <LineSeries key={s.id} data={s.data} color={s.color || "#2979ff"} strokeWidth={2.5} />;
            })}
          </XYPlot>
        </div>
      ) : (
        <Typography variant="caption" color="textSecondary">
          Interactive plot renders on client.
        </Typography>
      )}
    </Paper>
  );
};
