import React from "react";
import { navigate } from "gatsby";
import { Paper, Box, Typography, Chip, Grid, makeStyles } from "@material-ui/core";

const useStyles = makeStyles(theme => ({
  paper: {
    padding: theme.spacing(2),
    border: `1px solid ${theme.palette.divider}`,
    marginBottom: theme.spacing(1.5)
  },
  clauseBox: {
    padding: theme.spacing(1, 1.5),
    borderRadius: 6,
    border: `1px solid ${theme.palette.divider}`,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: theme.spacing(0.75)
  }
}));

export const LogicVisualizer = ({ payload }) => {
  const classes = useStyles();
  if (!payload) return null;

  const {
    title = "Boolean Formula / Verifier State",
    variables = {},
    clauses = [],
    circuit = null,
    certificate = null,
    classMap = null,
    ilpModel = null,
    proofSteps = null
  } = payload;

  return (
    <Paper className={classes.paper} elevation={1}>
      <Typography variant="subtitle2" style={{ fontWeight: 700, marginBottom: 10 }}>
        {title}
      </Typography>

      {Object.keys(variables).length > 0 && (
        <Box mb={2}>
          <Typography variant="caption" color="textSecondary" style={{ fontWeight: 700 }} display="block" gutterBottom>
            TRUTH ASSIGNMENT
          </Typography>
          <Box display="flex" flexWrap="wrap" style={{ gap: 6 }}>
            {Object.entries(variables).map(([name, val]) => (
              <Chip
                key={name}
                size="small"
                color={val === true ? "primary" : val === false ? "secondary" : "default"}
                label={`${name} = ${val === null || val === undefined ? "?" : val ? "T" : "F"}`}
              />
            ))}
          </Box>
        </Box>
      )}

      {clauses.length > 0 && (
        <Box mb={2}>
          <Typography variant="caption" color="textSecondary" style={{ fontWeight: 700 }} display="block" gutterBottom>
            CLAUSES EVALUATION
          </Typography>
          <Grid container spacing={1}>
            {clauses.map((clause, idx) => {
              const expr = (clause.literals || [])
                .map(lit => `${lit.negated ? "¬" : ""}${lit.var}`)
                .join(" ∨ ");
              const bg =
                clause.satisfied === true
                  ? "rgba(76, 175, 80, 0.16)"
                  : clause.satisfied === false
                  ? "rgba(244, 67, 54, 0.16)"
                  : "transparent";

              return (
                <Grid item xs={12} sm={6} key={clause.id || idx}>
                  <div className={classes.clauseBox} style={{ backgroundColor: bg }}>
                    <code>({expr})</code>
                    <Chip
                      size="small"
                      label={
                        clause.satisfied === true
                          ? "SAT"
                          : clause.satisfied === false
                          ? "UNSAT"
                          : "Pending"
                      }
                      color={clause.satisfied === true ? "primary" : "default"}
                    />
                  </div>
                </Grid>
              );
            })}
          </Grid>
        </Box>
      )}

      {circuit && Array.isArray(circuit.gates) && (
        <Box mb={2}>
          <Typography variant="caption" color="textSecondary" style={{ fontWeight: 700 }} display="block" gutterBottom>
            BOOLEAN CIRCUIT EVALUATION
          </Typography>
          <svg
            viewBox="0 0 540 220"
            style={{
              width: "100%",
              height: 220,
              borderRadius: 6,
              border: "1px solid rgba(150,150,150,0.3)"
            }}
          >
            {circuit.gates.map(gate => (
              <g key={gate.id} transform={`translate(${gate.x}, ${gate.y})`}>
                <rect
                  x={-28}
                  y={-16}
                  width={56}
                  height={32}
                  rx={6}
                  fill={
                    gate.output === true
                      ? "#4caf50"
                      : gate.output === false
                      ? "#f44336"
                      : "#455a64"
                  }
                />
                <text textAnchor="middle" y={4} fill="#fff" fontSize="11" fontWeight="bold" fontFamily="monospace">
                  {gate.type}
                </text>
              </g>
            ))}
          </svg>
        </Box>
      )}

      {certificate && Array.isArray(certificate.checks) && (
        <Box mb={2}>
          <Typography variant="caption" color="textSecondary" style={{ fontWeight: 700 }} display="block" gutterBottom>
            POLYNOMIAL VERIFIER CHECKS
          </Typography>
          {certificate.checks.map((chk, idx) => (
            <Box key={idx} display="flex" justifyContent="space-between" alignItems="center" my={0.5}>
              <Typography variant="body2">{chk.label}</Typography>
              <Chip
                size="small"
                color={chk.passed ? "primary" : "secondary"}
                label={chk.passed ? "PASS" : "FAIL"}
              />
            </Box>
          ))}
        </Box>
      )}

      {Array.isArray(classMap) && (
        <Grid container spacing={1.5} style={{ marginBottom: 12 }}>
          {classMap.map(cls => (
            <Grid item xs={12} sm={6} key={cls.id}>
              <Box
                p={1.5}
                borderRadius={6}
                style={{
                  border: `2px solid ${cls.highlight ? "#ff9800" : cls.accent || "#607d8b"}`,
                  backgroundColor: cls.highlight ? "rgba(255, 152, 0, 0.1)" : "transparent"
                }}
              >
                <Typography variant="subtitle2" style={{ fontWeight: 700 }}>
                  {cls.title}
                </Typography>
                <Typography variant="caption" color="textSecondary" display="block" gutterBottom>
                  {cls.definition}
                </Typography>
                <Box display="flex" flexWrap="wrap" style={{ gap: 5 }} mt={0.5}>
                  {(cls.problems || []).map(p => (
                    <Chip
                      key={p.name}
                      size="small"
                      clickable={Boolean(p.route)}
                      color={cls.highlight ? "secondary" : "default"}
                      variant="outlined"
                      label={p.name}
                      onClick={() => p.route && navigate(p.route)}
                    />
                  ))}
                </Box>
              </Box>
            </Grid>
          ))}
        </Grid>
      )}

      {ilpModel && (
        <Box mb={2}>
          <Box mb={1}>
            <Chip size="small" color="secondary" label={`Objective: ${ilpModel.objective}`} />
          </Box>
          <Typography variant="caption" color="textSecondary" style={{ fontWeight: 700 }} display="block">
            VARIABLES: {ilpModel.variablesDesc}
          </Typography>
          <Box mt={1}>
            {(ilpModel.constraints || []).map((c, idx) => (
              <Box
                key={idx}
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                my={0.5}
                p={0.75}
                borderRadius={4}
                style={{ border: "1px solid rgba(150,150,150,0.3)" }}
              >
                <code>{c.expr}</code>
                <Chip
                  size="small"
                  color={c.satisfied ? "primary" : "secondary"}
                  label={c.satisfied ? "Satisfied" : "Pending / Violated"}
                />
              </Box>
            ))}
          </Box>
        </Box>
      )}

      {Array.isArray(proofSteps) && (
        <Box>
          {proofSteps.map((st, idx) => (
            <Box
              key={idx}
              p={1}
              my={0.75}
              borderRadius={6}
              style={{
                border: `1px solid ${st.active ? "#ff9800" : "rgba(150,150,150,0.3)"}`,
                backgroundColor: st.active ? "rgba(255, 152, 0, 0.12)" : "transparent"
              }}
            >
              <Typography variant="body2" style={{ fontWeight: st.active ? 700 : 400 }}>
                {idx + 1}. {st.label}
              </Typography>
              {st.detail && (
                <Typography variant="caption" color="textSecondary">
                  {st.detail}
                </Typography>
              )}
            </Box>
          ))}
        </Box>
      )}
    </Paper>
  );
};
