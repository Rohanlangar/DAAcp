import React from "react";
import { Paper, Box, Typography, Chip, makeStyles } from "@material-ui/core";

const useStyles = makeStyles(theme => ({
  paper: {
    padding: theme.spacing(2),
    border: `1px solid ${theme.palette.divider}`,
    marginBottom: theme.spacing(1.5)
  },
  svgCanvas: {
    width: "100%",
    height: 340,
    borderRadius: 6,
    border: `1px solid ${theme.palette.divider}`,
    backgroundColor: theme.palette.type === "dark" ? "#16191e" : "#f8fafc"
  }
}));

export const Plane2DVisualizer = ({ payload }) => {
  const classes = useStyles();
  if (!payload || !Array.isArray(payload.points)) return null;

  const {
    title = "2D Euclidean Plane",
    points = [],
    divideX = null,
    strip = null,
    comparingPair = null,
    bestPair = null
  } = payload;

  const w = 600;
  const h = 340;
  const pad = 34;

  const xs = points.map(p => p.x);
  const ys = points.map(p => p.y);
  const minX = xs.length ? Math.min(...xs) - 5 : 0;
  const maxX = xs.length ? Math.max(...xs) + 5 : 100;
  const minY = ys.length ? Math.min(...ys) - 5 : 0;
  const maxY = ys.length ? Math.max(...ys) + 5 : 100;

  const mapX = x => pad + ((x - minX) / Math.max(maxX - minX, 1)) * (w - 2 * pad);
  const mapY = y => h - pad - ((y - minY) / Math.max(maxY - minY, 1)) * (h - 2 * pad);

  return (
    <Paper className={classes.paper} elevation={1}>
      <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" mb={1}>
        <Typography variant="subtitle2" style={{ fontWeight: 700 }}>
          {title}
        </Typography>
        <Box display="flex" style={{ gap: 6 }}>
          {divideX !== null && (
            <Chip size="small" variant="outlined" label={`Divide x = ${divideX.toFixed(1)}`} />
          )}
          {bestPair && bestPair.distance !== undefined && (
            <Chip
              size="small"
              color="primary"
              label={`Closest d = ${bestPair.distance.toFixed(2)}`}
            />
          )}
        </Box>
      </Box>

      <svg viewBox={`0 0 ${w} ${h}`} className={classes.svgCanvas}>
        {strip && (
          <rect
            x={mapX(strip.leftX)}
            y={pad / 2}
            width={Math.max(4, mapX(strip.rightX) - mapX(strip.leftX))}
            height={h - pad}
            fill="rgba(255, 152, 0, 0.14)"
            stroke="rgba(255, 152, 0, 0.5)"
            strokeDasharray="4,3"
          />
        )}

        {divideX !== null && (
          <line
            x1={mapX(divideX)}
            y1={pad / 2}
            x2={mapX(divideX)}
            y2={h - pad / 2}
            stroke="#29b6f6"
            strokeWidth={2}
            strokeDasharray="6,4"
          />
        )}

        {comparingPair && comparingPair.length === 2 && (
          <line
            x1={mapX(comparingPair[0].x)}
            y1={mapY(comparingPair[0].y)}
            x2={mapX(comparingPair[1].x)}
            y2={mapY(comparingPair[1].y)}
            stroke="#ff9800"
            strokeWidth={2.5}
            strokeDasharray="4,3"
          />
        )}

        {bestPair && bestPair.pair && bestPair.pair.length === 2 && (
          <line
            x1={mapX(bestPair.pair[0].x)}
            y1={mapY(bestPair.pair[0].y)}
            x2={mapX(bestPair.pair[1].x)}
            y2={mapY(bestPair.pair[1].y)}
            stroke="#4caf50"
            strokeWidth={3}
          />
        )}

        {points.map((pt, idx) => {
          const cx = mapX(pt.x);
          const cy = mapY(pt.y);
          const fill =
            pt.role === "comparing"
              ? "#ff9800"
              : pt.role === "best"
              ? "#4caf50"
              : pt.role === "strip"
              ? "#ab47bc"
              : "#2979ff";
          return (
            <g key={pt.id || idx}>
              <circle cx={cx} cy={cy} r={6} fill={fill} stroke="#fff" strokeWidth={1.5} />
              <text x={cx + 8} y={cy - 4} fill="#90a4ae" fontSize="10" fontFamily="monospace">
                {pt.label || `(${pt.x},${pt.y})`}
              </text>
            </g>
          );
        })}
      </svg>
    </Paper>
  );
};
