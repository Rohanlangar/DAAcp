import React from "react";
import { Paper, Box, Typography, Grid, Chip, makeStyles } from "@material-ui/core";

const useStyles = makeStyles(theme => ({
  paper: {
    padding: theme.spacing(2),
    border: `1px solid ${theme.palette.divider}`,
    marginBottom: theme.spacing(1.5)
  },
  svgCanvas: {
    width: "100%",
    height: 290,
    borderRadius: 6,
    border: `1px solid ${theme.palette.divider}`,
    backgroundColor: theme.palette.type === "dark" ? "#16191e" : "#f8fafc"
  }
}));

const renderFlowSvg = (nodes, edges, isResidual, minCut, classes) => {
  const nodeMap = {};
  nodes.forEach(n => {
    nodeMap[n.id] = n;
  });

  const markerId = isResidual ? "res-arrow" : "flow-arrow";

  return (
    <svg viewBox="0 0 460 280" className={classes.svgCanvas}>
      <defs>
        <marker id={markerId} markerWidth="8" markerHeight="8" refX="21" refY="3" orient="auto">
          <path d="M0,0 L0,6 L7,3 z" fill={isResidual ? "#29b6f6" : "#90a4ae"} />
        </marker>
      </defs>

      {edges.map((e, idx) => {
        const u = nodeMap[e.from];
        const v = nodeMap[e.to];
        if (!u || !v) return null;

        const isPath = e.role === "augmenting";
        const isCut = e.role === "mincut";
        const stroke = isCut
          ? "#ef5350"
          : isPath
          ? "#ff9800"
          : e.isBackward
          ? "#ab47bc"
          : isResidual
          ? "#29b6f6"
          : "#78909c";

        const hasReverse = edges.some(o => o.from === e.to && o.to === e.from);
        const dx = v.x - u.x;
        const dy = v.y - u.y;
        const len = Math.hypot(dx, dy) || 1;
        const offset = hasReverse ? 16 : 0;
        const mx = (u.x + v.x) / 2 + (-dy / len) * offset;
        const my = (u.y + v.y) / 2 + (dx / len) * offset;

        const labelText = isResidual ? `${e.capacity}` : `${e.flow || 0}/${e.capacity}`;

        return (
          <g key={`${e.from}-${e.to}-${idx}`}>
            {hasReverse ? (
              <path
                d={`M ${u.x} ${u.y} Q ${mx} ${my} ${v.x} ${v.y}`}
                fill="none"
                stroke={stroke}
                strokeWidth={isPath || isCut ? 3 : 1.75}
                strokeDasharray={e.isBackward || isCut ? "5,4" : undefined}
                markerEnd={`url(#${markerId})`}
              />
            ) : (
              <line
                x1={u.x}
                y1={u.y}
                x2={v.x}
                y2={v.y}
                stroke={stroke}
                strokeWidth={isPath || isCut ? 3 : 1.75}
                strokeDasharray={e.isBackward || isCut ? "5,4" : undefined}
                markerEnd={`url(#${markerId})`}
              />
            )}
            <g transform={`translate(${mx}, ${my})`}>
              <rect x={-18} y={-9} width={36} height={16} rx={4} fill="rgba(18,22,28,0.88)" />
              <text textAnchor="middle" y={3} fill="#fff" fontSize="9.5" fontFamily="monospace" fontWeight="bold">
                {labelText}
              </text>
            </g>
          </g>
        );
      })}

      {nodes.map(node => {
        const sSide = minCut && minCut.sSide && minCut.sSide.includes(node.id);
        const tSide = minCut && minCut.tSide && minCut.tSide.includes(node.id);
        const fill = sSide
          ? "#2e7d32"
          : tSide
          ? "#c62828"
          : node.role === "source"
          ? "#ab47bc"
          : node.role === "sink"
          ? "#ef5350"
          : "#2979ff";
        return (
          <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
            <circle r={18} fill={fill} stroke="#fff" strokeWidth={1.5} />
            <text textAnchor="middle" y={4} fill="#fff" fontSize="11" fontWeight="bold" fontFamily="monospace">
              {node.label || node.id}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export const FlowNetworkVisualizer = ({ payload }) => {
  const classes = useStyles();
  if (!payload || !Array.isArray(payload.nodes)) return null;

  const {
    nodes = [],
    edges = [],
    residualEdges = [],
    augmentingPath = [],
    bottleneck = null,
    totalFlow = 0,
    minCut = null
  } = payload;

  return (
    <Paper className={classes.paper} elevation={1}>
      <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" mb={1.5} style={{ gap: 8 }}>
        <Typography variant="subtitle2" style={{ fontWeight: 700 }}>
          Flow Network & Residual Graph
        </Typography>
        <Box display="flex" flexWrap="wrap" style={{ gap: 6 }}>
          <Chip size="small" color="primary" label={`Total Flow: ${totalFlow}`} />
          {bottleneck !== null && bottleneck !== undefined && (
            <Chip size="small" color="secondary" label={`Bottleneck: ${bottleneck}`} />
          )}
          {augmentingPath.length > 0 && (
            <Chip size="small" variant="outlined" label={`Path: ${augmentingPath.join(" → ")}`} />
          )}
          {minCut && (
            <Chip
              size="small"
              variant="outlined"
              color="secondary"
              label={`Min-Cut Capacity: ${minCut.cutCapacity} (${minCut.verified ? "Matches Max Flow" : ""})`}
            />
          )}
        </Box>
      </Box>

      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <Typography variant="caption" color="textSecondary" style={{ fontWeight: 700 }} display="block" gutterBottom>
            FLOW NETWORK (flow / capacity)
          </Typography>
          {renderFlowSvg(nodes, edges, false, minCut, classes)}
        </Grid>

        <Grid item xs={12} md={6}>
          <Typography variant="caption" color="textSecondary" style={{ fontWeight: 700 }} display="block" gutterBottom>
            RESIDUAL GRAPH (forward + backward edges)
          </Typography>
          {renderFlowSvg(nodes, residualEdges, true, minCut, classes)}
        </Grid>
      </Grid>
    </Paper>
  );
};
