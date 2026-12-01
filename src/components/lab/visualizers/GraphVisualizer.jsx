import React, { useState, useRef, useEffect } from "react";
import { Paper, Box, Typography, Grid, Chip, makeStyles } from "@material-ui/core";

const VERTEX_ROLE_COLORS = {
  unvisited: "#455a64",
  current: "#ff9800",
  visiting: "#29b6f6",
  inQueue: "#29b6f6",
  visited: "#4caf50",
  inSolution: "#4caf50",
  start: "#ab47bc",
  target: "#ef5350",
  rejected: "#9e9e9e",
  pruned: "#f44336"
};

const PALETTE_COLORS = ["#2979ff", "#ff9800", "#4caf50", "#e91e63", "#9c27b0", "#00bcd4"];

const EDGE_ROLE_COLORS = {
  default: "#78909c",
  considering: "#ff9800",
  treeEdge: "#4caf50",
  inSolution: "#4caf50",
  relaxed: "#29b6f6",
  backEdge: "#ef5350",
  forwardEdge: "#ab47bc",
  crossEdge: "#ffa726",
  rejected: "#f44336"
};

const useStyles = makeStyles(theme => ({
  paper: {
    padding: theme.spacing(2),
    border: `1px solid ${theme.palette.divider}`,
    marginBottom: theme.spacing(1.5)
  },
  svgCanvas: {
    width: "100%",
    height: 360,
    borderRadius: 6,
    border: `1px solid ${theme.palette.divider}`,
    backgroundColor: theme.palette.type === "dark" ? "#16191e" : "#f8fafc",
    userSelect: "none",
    cursor: "default"
  },
  auxPanel: {
    padding: theme.spacing(1.25),
    borderRadius: 6,
    border: `1px solid ${theme.palette.divider}`,
    backgroundColor: theme.palette.type === "dark" ? "#1c2026" : "#f9fafb",
    marginBottom: theme.spacing(1)
  }
}));

export const GraphVisualizer = ({ payload }) => {
  const classes = useStyles();
  const svgRef = useRef(null);
  const [dragPositions, setDragPositions] = useState({});
  const [draggingId, setDraggingId] = useState(null);

  const nodes = (payload && payload.nodes) || [];
  const edges = (payload && payload.edges) || [];
  const directed = Boolean(payload && payload.directed);
  const auxiliary = (payload && payload.auxiliary) || {};

  // Reset drag overrides if graph topology changes
  const nodeSignature = nodes.map(n => n.id).join(",");
  useEffect(() => {
    setDragPositions({});
  }, [nodeSignature]);

  if (!payload || nodes.length === 0) return null;

  const getPos = node => dragPositions[node.id] || { x: node.x || 100, y: node.y || 100 };

  const handleMouseMove = e => {
    if (!draggingId || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const scaleX = 640 / rect.width;
    const scaleY = 360 / rect.height;
    const x = Math.max(28, Math.min(612, (e.clientX - rect.left) * scaleX));
    const y = Math.max(28, Math.min(332, (e.clientY - rect.top) * scaleY));
    setDragPositions(prev => ({ ...prev, [draggingId]: { x, y } }));
  };

  const nodeMap = {};
  nodes.forEach(n => {
    nodeMap[n.id] = { ...n, ...getPos(n) };
  });

  return (
    <Paper className={classes.paper} elevation={1}>
      <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" mb={1}>
        <Typography variant="subtitle2" style={{ fontWeight: 700 }}>
          {payload.title || "Graph Visualization"}
        </Typography>
        <Typography variant="caption" color="textSecondary">
          Drag vertices to reposition
        </Typography>
      </Box>

      <Grid container spacing={2}>
        <Grid item xs={12} md={8}>
          <svg
            ref={svgRef}
            viewBox="0 0 640 360"
            className={classes.svgCanvas}
            onMouseMove={handleMouseMove}
            onMouseUp={() => setDraggingId(null)}
            onMouseLeave={() => setDraggingId(null)}
          >
            <defs>
              <marker id="graph-arrow-default" markerWidth="9" markerHeight="9" refX="24" refY="3.5" orient="auto">
                <path d="M0,0 L0,7 L8,3.5 z" fill="#78909c" />
              </marker>
              <marker id="graph-arrow-active" markerWidth="9" markerHeight="9" refX="24" refY="3.5" orient="auto">
                <path d="M0,0 L0,7 L8,3.5 z" fill="#ff9800" />
              </marker>
              <marker id="graph-arrow-sol" markerWidth="9" markerHeight="9" refX="24" refY="3.5" orient="auto">
                <path d="M0,0 L0,7 L8,3.5 z" fill="#4caf50" />
              </marker>
            </defs>

            {edges.map((edge, idx) => {
              const u = nodeMap[edge.from];
              const v = nodeMap[edge.to];
              if (!u || !v) return null;

              const role = edge.role || "default";
              const stroke = EDGE_ROLE_COLORS[role] || EDGE_ROLE_COLORS.default;
              const isHighlighted = role !== "default";
              const isDirectedEdge = edge.directed !== undefined ? edge.directed : directed;
              const hasReverse =
                isDirectedEdge && edges.some(other => other.from === edge.to && other.to === edge.from);

              const dx = v.x - u.x;
              const dy = v.y - u.y;
              const len = Math.hypot(dx, dy) || 1;
              const offset = hasReverse ? 14 : 0;
              const nx = (-dy / len) * offset;
              const ny = (dx / len) * offset;
              const mx = (u.x + v.x) / 2 + nx;
              const my = (u.y + v.y) / 2 + ny;

              const markerEnd = isDirectedEdge
                ? role === "considering"
                  ? "url(#graph-arrow-active)"
                  : role === "treeEdge" || role === "inSolution"
                  ? "url(#graph-arrow-sol)"
                  : "url(#graph-arrow-default)"
                : undefined;

              return (
                <g key={`${edge.from}-${edge.to}-${idx}`}>
                  {hasReverse ? (
                    <path
                      d={`M ${u.x} ${u.y} Q ${mx} ${my} ${v.x} ${v.y}`}
                      fill="none"
                      stroke={stroke}
                      strokeWidth={isHighlighted ? 3 : 1.75}
                      strokeDasharray={role === "rejected" || role === "backEdge" ? "5,4" : undefined}
                      markerEnd={markerEnd}
                    />
                  ) : (
                    <line
                      x1={u.x}
                      y1={u.y}
                      x2={v.x}
                      y2={v.y}
                      stroke={stroke}
                      strokeWidth={isHighlighted ? 3 : 1.75}
                      strokeDasharray={role === "rejected" || role === "backEdge" ? "5,4" : undefined}
                      markerEnd={markerEnd}
                    />
                  )}
                  {(edge.weight !== undefined || edge.label) && (
                    <g transform={`translate(${mx}, ${my})`}>
                      <rect x={-14} y={-10} width={28} height={18} rx={4} fill="rgba(18,22,28,0.85)" />
                      <text
                        textAnchor="middle"
                        y={3}
                        fill="#fff"
                        fontSize="10"
                        fontWeight="bold"
                        fontFamily="monospace"
                      >
                        {edge.label || edge.weight}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {nodes.map(node => {
              const pos = nodeMap[node.id];
              const fill =
                node.colorIndex !== undefined && node.colorIndex !== null
                  ? PALETTE_COLORS[node.colorIndex % PALETTE_COLORS.length]
                  : VERTEX_ROLE_COLORS[node.role] || VERTEX_ROLE_COLORS.unvisited;
              return (
                <g
                  key={node.id}
                  transform={`translate(${pos.x}, ${pos.y})`}
                  style={{ cursor: "grab" }}
                  onMouseDown={() => setDraggingId(node.id)}
                >
                  <circle
                    r={20}
                    fill={fill}
                    stroke={node.role === "current" ? "#fff" : "rgba(255,255,255,0.65)"}
                    strokeWidth={node.role === "current" ? 3 : 1.5}
                  />
                  <text
                    textAnchor="middle"
                    y={4}
                    fill="#fff"
                    fontSize="12"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    {node.label || node.id}
                  </text>
                  {node.distance !== undefined && (
                    <text
                      textAnchor="middle"
                      y={-25}
                      fill="#ffb74d"
                      fontSize="10"
                      fontWeight="bold"
                      fontFamily="monospace"
                    >
                      d={node.distance === Infinity ? "∞" : node.distance}
                    </text>
                  )}
                  {(node.discovery !== undefined || node.finish !== undefined) && (
                    <text
                      textAnchor="middle"
                      y={32}
                      fill="#90caf9"
                      fontSize="10"
                      fontFamily="monospace"
                    >
                      {node.discovery || "·"}/{node.finish || "·"}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </Grid>

        <Grid item xs={12} md={4}>
          {auxiliary.queue && (
            <div className={classes.auxPanel}>
              <Typography variant="caption" color="textSecondary" style={{ fontWeight: 700 }} display="block">
                QUEUE (FIFO)
              </Typography>
              <Box display="flex" flexWrap="wrap" style={{ gap: 4 }} mt={0.5}>
                {auxiliary.queue.length === 0 ? (
                  <Typography variant="caption" color="textSecondary">[empty]</Typography>
                ) : (
                  auxiliary.queue.map((item, i) => <Chip key={i} size="small" label={String(item)} />)
                )}
              </Box>
            </div>
          )}

          {auxiliary.stack && (
            <div className={classes.auxPanel}>
              <Typography variant="caption" color="textSecondary" style={{ fontWeight: 700 }} display="block">
                STACK (LIFO)
              </Typography>
              <Box display="flex" flexWrap="wrap" style={{ gap: 4 }} mt={0.5}>
                {auxiliary.stack.length === 0 ? (
                  <Typography variant="caption" color="textSecondary">[empty]</Typography>
                ) : (
                  auxiliary.stack.map((item, i) => <Chip key={i} size="small" label={String(item)} />)
                )}
              </Box>
            </div>
          )}

          {auxiliary.priorityQueue && (
            <div className={classes.auxPanel}>
              <Typography variant="caption" color="textSecondary" style={{ fontWeight: 700 }} display="block">
                PRIORITY QUEUE
              </Typography>
              <Box display="flex" flexWrap="wrap" style={{ gap: 4 }} mt={0.5}>
                {auxiliary.priorityQueue.length === 0 ? (
                  <Typography variant="caption" color="textSecondary">[empty]</Typography>
                ) : (
                  auxiliary.priorityQueue.map((item, i) => (
                    <Chip
                      key={i}
                      size="small"
                      variant="outlined"
                      label={typeof item === "object" ? `${item.id}:${item.key}` : String(item)}
                    />
                  ))
                )}
              </Box>
            </div>
          )}

          {auxiliary.unionFind && (
            <div className={classes.auxPanel}>
              <Typography variant="caption" color="textSecondary" style={{ fontWeight: 700 }} display="block">
                UNION-FIND (PARENT)
              </Typography>
              <Box display="flex" flexWrap="wrap" style={{ gap: 4 }} mt={0.5}>
                {Object.entries(auxiliary.unionFind.parent || {}).map(([k, p]) => (
                  <Chip key={k} size="small" variant="outlined" label={`${k}→${p}`} />
                ))}
              </Box>
            </div>
          )}

          {auxiliary.distances && (
            <div className={classes.auxPanel}>
              <Typography variant="caption" color="textSecondary" style={{ fontWeight: 700 }} display="block">
                DISTANCES / KEYS
              </Typography>
              <Box display="flex" flexWrap="wrap" style={{ gap: 4 }} mt={0.5}>
                {Object.entries(auxiliary.distances).map(([k, d]) => (
                  <Chip
                    key={k}
                    size="small"
                    variant="outlined"
                    label={`${k}: ${d === Infinity ? "∞" : d}`}
                  />
                ))}
              </Box>
            </div>
          )}
        </Grid>
      </Grid>
    </Paper>
  );
};
