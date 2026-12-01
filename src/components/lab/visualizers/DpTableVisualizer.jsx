import React from "react";
import { Paper, Box, Typography, Chip, makeStyles } from "@material-ui/core";

const useStyles = makeStyles(theme => ({
  paper: {
    padding: theme.spacing(2),
    border: `1px solid ${theme.palette.divider}`,
    marginBottom: theme.spacing(1.5)
  },
  gridScroll: {
    overflowX: "auto",
    position: "relative",
    paddingBottom: theme.spacing(1)
  },
  table: {
    borderCollapse: "collapse",
    margin: "0 auto",
    position: "relative"
  },
  headerCell: {
    padding: "6px 10px",
    fontSize: "0.75rem",
    fontWeight: 700,
    textAlign: "center",
    border: `1px solid ${theme.palette.divider}`,
    backgroundColor: theme.palette.type === "dark" ? "#23272e" : "#eef2f6",
    minWidth: 44
  },
  cell: {
    width: 48,
    height: 38,
    textAlign: "center",
    fontSize: "0.8rem",
    fontFamily: "'Fira Code', 'Consolas', monospace",
    border: `1px solid ${theme.palette.divider}`,
    transition: "background-color 0.15s ease"
  },
  legend: {
    display: "flex",
    flexWrap: "wrap",
    gap: 12,
    marginTop: theme.spacing(1.5),
    paddingTop: theme.spacing(1),
    borderTop: `1px solid ${theme.palette.divider}`
  },
  swatch: {
    width: 11,
    height: 11,
    borderRadius: 3,
    display: "inline-block",
    marginRight: 5
  }
}));

const isSameCell = (a, r, c) => a && a.row === r && a.col === c;
const hasCell = (list, r, c) => Array.isArray(list) && list.some(item => item.row === r && item.col === c);

const renderGrid = (table, opts, classes) => {
  const { rowHeaders, colHeaders, activeCell, dependencies, backtraceCells, updatedCells } = opts;
  const rows = table.length;
  const cols = rows > 0 && Array.isArray(table[0]) ? table[0].length : 0;
  if (rows === 0 || cols === 0) return null;

  // Compute SVG arrow overlay in cell coordinates (48x38 cell size + header offset)
  const cellW = 48;
  const cellH = 38;
  const headerW = rowHeaders ? 48 : 0;
  const headerH = colHeaders ? 30 : 0;
  const svgW = headerW + cols * cellW;
  const svgH = headerH + rows * cellH;

  const cellCenter = (r, c) => ({
    x: headerW + c * cellW + cellW / 2,
    y: headerH + r * cellH + cellH / 2
  });

  const arrows =
    activeCell && Array.isArray(dependencies)
      ? dependencies
          .filter(d => d.row >= 0 && d.row < rows && d.col >= 0 && d.col < cols)
          .map((d, idx) => ({
            id: idx,
            from: cellCenter(d.row, d.col),
            to: cellCenter(activeCell.row, activeCell.col)
          }))
      : [];

  return (
    <div className={classes.gridScroll}>
      <Box position="relative" display="inline-block" minWidth="100%" textAlign="center">
        <Box position="relative" display="inline-block">
          <table className={classes.table}>
            {colHeaders && (
              <thead>
                <tr>
                  {rowHeaders && <th className={classes.headerCell}></th>}
                  {colHeaders.map((h, cIdx) => (
                    <th key={cIdx} className={classes.headerCell} style={{ height: headerH }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody>
              {table.map((rowArr, rIdx) => (
                <tr key={rIdx}>
                  {rowHeaders && (
                    <th className={classes.headerCell} style={{ width: headerW }}>
                      {rowHeaders[rIdx] !== undefined ? rowHeaders[rIdx] : rIdx}
                    </th>
                  )}
                  {rowArr.map((val, cIdx) => {
                    const active = isSameCell(activeCell, rIdx, cIdx);
                    const dep = hasCell(dependencies, rIdx, cIdx);
                    const trace = hasCell(backtraceCells, rIdx, cIdx);
                    const updated = hasCell(updatedCells, rIdx, cIdx);

                    let bg = "transparent";
                    let fontWeight = 400;
                    if (active) {
                      bg = "rgba(255, 152, 0, 0.38)";
                      fontWeight = 700;
                    } else if (trace) {
                      bg = "rgba(76, 175, 80, 0.35)";
                      fontWeight = 700;
                    } else if (dep) {
                      bg = "rgba(41, 121, 255, 0.28)";
                      fontWeight = 700;
                    } else if (updated) {
                      bg = "rgba(171, 71, 188, 0.26)";
                    }

                    const display =
                      val === Infinity ? "∞" : val === null || val === undefined ? "·" : String(val);

                    return (
                      <td
                        key={cIdx}
                        className={classes.cell}
                        style={{ backgroundColor: bg, fontWeight }}
                      >
                        {display}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>

          {arrows.length > 0 && (
            <svg
              width={svgW}
              height={svgH}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                pointerEvents: "none"
              }}
            >
              <defs>
                <marker
                  id="dp-arrow"
                  markerWidth="8"
                  markerHeight="8"
                  refX="6"
                  refY="3"
                  orient="auto"
                >
                  <path d="M0,0 L0,6 L7,3 z" fill="#ff9800" />
                </marker>
              </defs>
              {arrows.map(a => (
                <line
                  key={a.id}
                  x1={a.from.x}
                  y1={a.from.y}
                  x2={a.to.x}
                  y2={a.to.y}
                  stroke="#ff9800"
                  strokeWidth="2"
                  strokeOpacity="0.8"
                  markerEnd="url(#dp-arrow)"
                />
              ))}
            </svg>
          )}
        </Box>
      </Box>
    </div>
  );
};

export const DpTableVisualizer = ({ payload }) => {
  const classes = useStyles();
  if (!payload || !payload.table) return null;

  const table = Array.isArray(payload.table[0]) ? payload.table : [payload.table];
  const {
    tableTitle = "DP Table",
    rowHeaders,
    colHeaders,
    activeCell,
    dependencies,
    backtraceCells,
    updatedCells,
    reconstructedAnswer,
    secondaryTable
  } = payload;

  return (
    <Paper className={classes.paper} elevation={1}>
      <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" mb={1.5}>
        <Typography variant="subtitle2" style={{ fontWeight: 700 }}>
          {tableTitle}
        </Typography>
        {reconstructedAnswer && (
          <Chip
            size="small"
            color="primary"
            label={`Backtrace: ${reconstructedAnswer}`}
          />
        )}
      </Box>

      {renderGrid(
        table,
        { rowHeaders, colHeaders, activeCell, dependencies, backtraceCells, updatedCells },
        classes
      )}

      {secondaryTable && secondaryTable.table && (
        <Box mt={2}>
          <Typography variant="subtitle2" style={{ fontWeight: 700, marginBottom: 8 }}>
            {secondaryTable.title || "Split / Root Table"}
          </Typography>
          {renderGrid(
            secondaryTable.table,
            {
              rowHeaders: secondaryTable.rowHeaders || rowHeaders,
              colHeaders: secondaryTable.colHeaders || colHeaders,
              activeCell,
              backtraceCells
            },
            classes
          )}
        </Box>
      )}

      <div className={classes.legend}>
        {[
          ["Active Cell", "rgba(255, 152, 0, 0.55)"],
          ["Dependency Source", "rgba(41, 121, 255, 0.5)"],
          ["Backtrace / Optimal Path", "rgba(76, 175, 80, 0.5)"],
          ["Updated Cell", "rgba(171, 71, 188, 0.45)"]
        ].map(([label, color]) => (
          <Box key={label} display="flex" alignItems="center">
            <span className={classes.swatch} style={{ backgroundColor: color }} />
            <Typography variant="caption" color="textSecondary">
              {label}
            </Typography>
          </Box>
        ))}
      </div>
    </Paper>
  );
};
