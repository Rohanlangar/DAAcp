import React from "react";
import { Paper, Box, Typography, Chip, makeStyles } from "@material-ui/core";

const useStyles = makeStyles(theme => ({
  paper: {
    padding: theme.spacing(2),
    border: `1px solid ${theme.palette.divider}`,
    marginBottom: theme.spacing(1.5)
  },
  boardWrap: {
    display: "flex",
    justifyContent: "center",
    overflowX: "auto",
    padding: theme.spacing(1)
  },
  table: {
    borderCollapse: "collapse"
  },
  cell: {
    textAlign: "center",
    fontWeight: 700,
    fontFamily: "'Fira Code', 'Consolas', monospace",
    transition: "background-color 0.15s ease",
    userSelect: "none"
  }
}));

const hasCoord = (list, r, c) =>
  Array.isArray(list) && list.some(item => item.row === r && item.col === c);

export const BoardVisualizer = ({ payload }) => {
  const classes = useStyles();
  if (!payload || (!Array.isArray(payload.grid) && payload.boardType !== "hanoi")) return null;

  const {
    boardType = "nqueens",
    grid = [],
    activeCell = null,
    conflictCells = [],
    prunedCells = [],
    fixedCells = [],
    candidates = [],
    pegs = null,
    n: hanoiN = 3,
    lastMove = null
  } = payload;

  if (boardType === "hanoi" && pegs) {
    const pegNames = ["A", "B", "C"];
    const diskColors = ["#2979ff", "#ab47bc", "#4caf50", "#ff9800", "#ef5350"];
    return (
      <Paper className={classes.paper} elevation={1}>
        <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" mb={1.5}>
          <Typography variant="subtitle2" style={{ fontWeight: 700 }}>
            Tower of Hanoi Pegs ({hanoiN} Disks)
          </Typography>
          {lastMove && (
            <Chip
              size="small"
              color="secondary"
              label={`Disk ${lastMove.disk}: ${lastMove.from} → ${lastMove.to}`}
            />
          )}
        </Box>
        <Box display="flex" justifyContent="space-around" alignItems="flex-end" pt={2} pb={1} style={{ minHeight: 160 }}>
          {pegNames.map(peg => (
            <Box key={peg} display="flex" flexDirection="column" alignItems="center" width="30%">
              <Box
                display="flex"
                flexDirection="column-reverse"
                alignItems="center"
                justifyContent="flex-start"
                style={{
                  height: 120,
                  width: "100%",
                  borderBottom: "4px solid #78909c",
                  position: "relative",
                  gap: 4,
                  paddingBottom: 4
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    bottom: 0,
                    width: 6,
                    height: 112,
                    backgroundColor: "#607d8b",
                    borderRadius: 3,
                    zIndex: 0
                  }}
                />
                {(pegs[peg] || []).map(diskSize => (
                  <div
                    key={diskSize}
                    style={{
                      zIndex: 1,
                      width: `${30 + (diskSize / Math.max(hanoiN, 1)) * 62}%`,
                      height: 18,
                      borderRadius: 9,
                      backgroundColor: diskColors[(diskSize - 1) % diskColors.length],
                      color: "#fff",
                      fontSize: "0.72rem",
                      fontWeight: 700,
                      textAlign: "center",
                      lineHeight: "18px",
                      boxShadow: "0 2px 4px rgba(0,0,0,0.35)"
                    }}
                  >
                    {diskSize}
                  </div>
                ))}
              </Box>
              <Typography variant="caption" style={{ fontWeight: 700, marginTop: 6 }}>
                Peg {peg}
              </Typography>
            </Box>
          ))}
        </Box>
      </Paper>
    );
  }

  const n = grid.length;
  const isSudoku = boardType === "sudoku";
  const cellSize = isSudoku ? 36 : Math.max(32, Math.min(48, Math.floor(380 / Math.max(n, 4))));

  return (
    <Paper className={classes.paper} elevation={1}>
      <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" mb={1}>
        <Typography variant="subtitle2" style={{ fontWeight: 700 }}>
          {isSudoku ? "Sudoku 9×9 Board" : `${n}-Queens Chessboard`}
        </Typography>
        <Box display="flex" style={{ gap: 6 }} flexWrap="wrap">
          {activeCell && (
            <Chip
              size="small"
              color="secondary"
              variant="outlined"
              label={`Active: (${activeCell.row}, ${activeCell.col})`}
            />
          )}
          {candidates.length > 0 && (
            <Chip
              size="small"
              color="primary"
              variant="outlined"
              label={`Candidates: [${candidates.join(", ")}]`}
            />
          )}
        </Box>
      </Box>

      <div className={classes.boardWrap}>
        <table className={classes.table}>
          <tbody>
            {grid.map((rowArr, r) => (
              <tr key={r}>
                {rowArr.map((val, c) => {
                  const isActive = activeCell && activeCell.row === r && activeCell.col === c;
                  const isConflict = hasCoord(conflictCells, r, c);
                  const isPruned = hasCoord(prunedCells, r, c);
                  const isFixed = hasCoord(fixedCells, r, c);
                  const isDarkSquare = (r + c) % 2 === 1;

                  let bg = isSudoku
                    ? "rgba(255,255,255,0.03)"
                    : isDarkSquare
                    ? "rgba(120, 144, 156, 0.25)"
                    : "rgba(255, 255, 255, 0.06)";

                  if (isActive) bg = "rgba(255, 152, 0, 0.42)";
                  else if (isConflict) bg = "rgba(244, 67, 54, 0.35)";
                  else if (isPruned) bg = "rgba(233, 30, 99, 0.24)";
                  else if (!isSudoku && val === 1) bg = "rgba(76, 175, 80, 0.36)";
                  else if (isSudoku && isFixed) bg = "rgba(41, 121, 255, 0.16)";

                  const borderThickBottom = isSudoku && (r + 1) % 3 === 0 && r < n - 1 ? "2px solid #90a4ae" : "1px solid rgba(150,150,150,0.35)";
                  const borderThickRight = isSudoku && (c + 1) % 3 === 0 && c < n - 1 ? "2px solid #90a4ae" : "1px solid rgba(150,150,150,0.35)";

                  return (
                    <td
                      key={c}
                      className={classes.cell}
                      style={{
                        width: cellSize,
                        height: cellSize,
                        fontSize: isSudoku ? "0.9rem" : "1.2rem",
                        backgroundColor: bg,
                        borderTop: "1px solid rgba(150,150,150,0.35)",
                        borderLeft: "1px solid rgba(150,150,150,0.35)",
                        borderBottom: borderThickBottom,
                        borderRight: borderThickRight,
                        color: isFixed ? "#64b5f6" : "inherit"
                      }}
                    >
                      {isSudoku ? (val > 0 ? val : "") : val === 1 ? "♛" : isPruned ? "×" : ""}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Paper>
  );
};
