import React, { useMemo } from "react";
import { Paper, Box, Typography, Grid, Chip, makeStyles } from "@material-ui/core";

const useStyles = makeStyles(theme => ({
  paper: {
    padding: theme.spacing(2),
    border: `1px solid ${theme.palette.divider}`,
    marginBottom: theme.spacing(1.5)
  },
  stackBox: {
    display: "flex",
    flexDirection: "column-reverse",
    gap: 6,
    maxHeight: 240,
    overflowY: "auto",
    padding: theme.spacing(1),
    borderRadius: 6,
    border: `1px solid ${theme.palette.divider}`,
    backgroundColor: theme.palette.type === "dark" ? "#191c20" : "#f8f9fa"
  },
  frame: {
    padding: "6px 10px",
    borderRadius: 5,
    fontFamily: "'Fira Code', 'Consolas', monospace",
    fontSize: "0.75rem",
    border: `1px solid ${theme.palette.divider}`,
    backgroundColor: theme.palette.type === "dark" ? "#252930" : "#ffffff"
  },
  topFrame: {
    borderColor: theme.palette.secondary.main,
    backgroundColor:
      theme.palette.type === "dark" ? "rgba(255, 152, 0, 0.16)" : "rgba(255, 152, 0, 0.12)",
    fontWeight: 700
  },
  treeScroll: {
    overflowX: "auto",
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: 6,
    backgroundColor: theme.palette.type === "dark" ? "#191c20" : "#f8f9fa",
    padding: theme.spacing(1)
  }
}));

export const RecursionTreeVisualizer = ({ callStack = [], recursionTree = null }) => {
  const classes = useStyles();

  const layout = useMemo(() => {
    const nodes = (recursionTree && recursionTree.nodes) || [];
    if (nodes.length === 0) return { items: [], edges: [], width: 320, height: 120 };

    const byDepth = {};
    let maxDepth = 0;
    nodes.forEach(n => {
      if (!byDepth[n.depth]) byDepth[n.depth] = [];
      byDepth[n.depth].push(n);
      if (n.depth > maxDepth) maxDepth = n.depth;
    });

    const maxCols = Math.max(...Object.values(byDepth).map(arr => arr.length), 1);
    const width = Math.max(460, maxCols * 110);
    const rowHeight = 64;
    const height = Math.max(140, (maxDepth + 1) * rowHeight + 30);

    const posMap = {};
    const items = [];

    Object.entries(byDepth).forEach(([dStr, rowNodes]) => {
      const d = Number(dStr);
      const stepX = width / (rowNodes.length + 1);
      rowNodes.forEach((node, idx) => {
        const x = Math.round((idx + 1) * stepX);
        const y = 30 + d * rowHeight;
        posMap[node.id] = { x, y };
        items.push({ ...node, x, y });
      });
    });

    const edges = [];
    items.forEach(node => {
      if (node.parentId && posMap[node.parentId]) {
        edges.push({
          from: posMap[node.parentId],
          to: { x: node.x, y: node.y },
          id: `${node.parentId}->${node.id}`
        });
      }
    });

    return { items, edges, width, height };
  }, [recursionTree]);

  return (
    <Paper className={classes.paper} elevation={1}>
      <Grid container spacing={2}>
        <Grid item xs={12} md={4}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
            <Typography variant="subtitle2" style={{ fontWeight: 700 }}>
              Call Stack
            </Typography>
            <Chip size="small" label={`Depth: ${callStack.length}`} />
          </Box>
          <div className={classes.stackBox}>
            {callStack.length === 0 ? (
              <Typography variant="caption" color="textSecondary" align="center">
                Stack empty
              </Typography>
            ) : (
              callStack.map((frame, idx) => {
                const isTop = idx === callStack.length - 1;
                return (
                  <div
                    key={frame.id || idx}
                    className={`${classes.frame} ${isTop ? classes.topFrame : ""}`}
                  >
                    <div>{frame.label}</div>
                    {frame.args && (
                      <Typography variant="caption" color="textSecondary" style={{ fontSize: "0.68rem" }}>
                        [{frame.args}]
                      </Typography>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </Grid>

        <Grid item xs={12} md={8}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
            <Typography variant="subtitle2" style={{ fontWeight: 700 }}>
              Live Recursion Tree
            </Typography>
            <Typography variant="caption" color="textSecondary">
              Orange = Active · Green = Returned · Purple = Memo Hit · Red = Pruned
            </Typography>
          </Box>
          <div className={classes.treeScroll}>
            <svg width={layout.width} height={layout.height}>
              {layout.edges.map(e => (
                <line
                  key={e.id}
                  x1={e.from.x}
                  y1={e.from.y}
                  x2={e.to.x}
                  y2={e.to.y}
                  stroke="#888"
                  strokeWidth="1.5"
                  strokeOpacity="0.6"
                />
              ))}
              {layout.items.map(node => {
                const isActive = recursionTree && recursionTree.activeNodeId === node.id;
                const fill = isActive
                  ? "#ff9800"
                  : node.status === "done"
                  ? "#4caf50"
                  : node.status === "memo"
                  ? "#9c27b0"
                  : node.status === "pruned"
                  ? "#f44336"
                  : "#2979ff";
                return (
                  <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                    <rect
                      x={-44}
                      y={-18}
                      width={88}
                      height={36}
                      rx={6}
                      fill={fill}
                      stroke={isActive ? "#fff" : "none"}
                      strokeWidth={isActive ? 2 : 0}
                    />
                    <text
                      textAnchor="middle"
                      y={-2}
                      fill="#fff"
                      fontSize="10"
                      fontWeight="bold"
                      fontFamily="monospace"
                    >
                      {node.label}
                    </text>
                    <text
                      textAnchor="middle"
                      y={12}
                      fill="#f5f5f5"
                      fontSize="9"
                      fontFamily="monospace"
                    >
                      {String(node.sublabel || "").slice(0, 14)}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </Grid>
      </Grid>
    </Paper>
  );
};
