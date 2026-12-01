import React, { useMemo } from "react";
import {
  Paper,
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Chip,
  makeStyles
} from "@material-ui/core";

const useStyles = makeStyles(theme => ({
  paper: {
    padding: theme.spacing(2),
    border: `1px solid ${theme.palette.divider}`,
    marginBottom: theme.spacing(1.5)
  },
  svgWrap: {
    overflowX: "auto",
    borderRadius: 6,
    border: `1px solid ${theme.palette.divider}`,
    backgroundColor: theme.palette.type === "dark" ? "#181b20" : "#f8f9fa",
    padding: theme.spacing(1)
  }
}));

export const TreeVisualizer = ({ payload }) => {
  const classes = useStyles();

  const layout = useMemo(() => {
    if (!payload || !Array.isArray(payload.nodes) || payload.nodes.length === 0) {
      return { items: [], edges: [], width: 460, height: 180 };
    }
    const nodes = payload.nodes;
    const byDepth = {};
    let maxDepth = 0;
    nodes.forEach(n => {
      const d = n.depth || 0;
      if (!byDepth[d]) byDepth[d] = [];
      byDepth[d].push(n);
      if (d > maxDepth) maxDepth = d;
    });

    const maxCols = Math.max(...Object.values(byDepth).map(arr => arr.length), 1);
    const width = Math.max(520, maxCols * 105);
    const rowH = 74;
    const height = Math.max(200, (maxDepth + 1) * rowH + 34);

    const pos = {};
    const items = [];
    Object.entries(byDepth).forEach(([dStr, list]) => {
      const d = Number(dStr);
      const stepX = width / (list.length + 1);
      list.forEach((node, idx) => {
        const x = node.x !== undefined ? node.x : Math.round((idx + 1) * stepX);
        const y = node.y !== undefined ? node.y : 34 + d * rowH;
        pos[node.id] = { x, y };
        items.push({ ...node, x, y });
      });
    });

    const edges = [];
    items.forEach(node => {
      if (node.parentId && pos[node.parentId]) {
        edges.push({
          id: `${node.parentId}-${node.id}`,
          from: pos[node.parentId],
          to: { x: node.x, y: node.y },
          label: node.edgeLabel,
          role: node.edgeRole
        });
      }
    });

    return { items, edges, width, height };
  }, [payload]);

  if (!payload || !Array.isArray(payload.nodes)) return null;
  const { title = "Tree Visualization", activeNodeId, codeTable, encodedOutput } = payload;

  return (
    <Paper className={classes.paper} elevation={1}>
      <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" mb={1}>
        <Typography variant="subtitle2" style={{ fontWeight: 700 }}>
          {title}
        </Typography>
        {encodedOutput && (
          <Chip size="small" color="secondary" variant="outlined" label={`Encoded: ${encodedOutput}`} />
        )}
      </Box>

      <div className={classes.svgWrap}>
        <svg width={layout.width} height={layout.height}>
          {layout.edges.map(e => (
            <g key={e.id}>
              <line
                x1={e.from.x}
                y1={e.from.y}
                x2={e.to.x}
                y2={e.to.y}
                stroke={e.role === "active" ? "#ff9800" : "#888"}
                strokeWidth={e.role === "active" ? 2.5 : 1.5}
              />
              {e.label !== undefined && e.label !== null && (
                <text
                  x={(e.from.x + e.to.x) / 2 + 6}
                  y={(e.from.y + e.to.y) / 2}
                  fill="#ffb74d"
                  fontSize="11"
                  fontWeight="bold"
                >
                  {e.label}
                </text>
              )}
            </g>
          ))}

          {layout.items.map(node => {
            const isActive = activeNodeId === node.id;
            const fill = isActive
              ? "#ff9800"
              : node.role === "selected" || node.role === "done"
              ? "#4caf50"
              : node.role === "excluded"
              ? "#757575"
              : "#2979ff";
            return (
              <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
                <circle r={20} fill={fill} stroke="#fff" strokeWidth={isActive ? 2.5 : 1} />
                <text
                  textAnchor="middle"
                  y={4}
                  fill="#fff"
                  fontSize="11"
                  fontWeight="bold"
                  fontFamily="monospace"
                >
                  {node.label}
                </text>
                {node.sublabel && (
                  <text
                    textAnchor="middle"
                    y={32}
                    fill="#90a4ae"
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    {node.sublabel}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {Array.isArray(codeTable) && codeTable.length > 0 && (
        <Box mt={1.5}>
          <Typography variant="caption" color="textSecondary" style={{ fontWeight: 700 }}>
            GENERATED CODE TABLE
          </Typography>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Symbol</TableCell>
                <TableCell>Frequency</TableCell>
                <TableCell>Binary Code</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {codeTable.map((row, idx) => (
                <TableRow key={idx}>
                  <TableCell><code>{row.symbol}</code></TableCell>
                  <TableCell>{row.freq}</TableCell>
                  <TableCell><code>{row.code}</code></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      )}
    </Paper>
  );
};
