import React, { useState, useMemo } from "react";
import { navigate } from "gatsby";
import {
  Box,
  Typography,
  Paper,
  Checkbox,
  FormControlLabel,
  Chip,
  Button
} from "@material-ui/core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCompass, faArrowRight } from "@fortawesome/free-solid-svg-icons";
import { SEO } from "../../../components";
import { LabShell } from "../../../components/lab/navigation/LabShell";
import { PROBLEM_TRAITS, recommendStrategy } from "../../../lab/tools/strategyAdvisor";

const StrategyAdvisorPage = () => {
  const [selected, setSelected] = useState(["overlappingSubproblems"]);

  const toggleTrait = id => {
    setSelected(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const advice = useMemo(() => recommendStrategy(selected), [selected]);

  return (
    <>
      <SEO subtitle="Algorithm Strategy Advisor" />
      <LabShell currentPath="/lab/tools/strategy-advisor" title="Strategy Advisor">
        <Typography variant="h5" style={{ fontWeight: 700 }} gutterBottom>
          Algorithmic Strategy Advisor
        </Typography>
        <Typography variant="body2" color="textSecondary" paragraph>
          Select the structural traits of your problem to identify the recommended DAA paradigm and
          jump directly to matching visualizations.
        </Typography>

        <Paper style={{ padding: 16, marginBottom: 16 }} variant="outlined">
          <Typography variant="caption" color="textSecondary" style={{ fontWeight: 700 }} display="block" gutterBottom>
            PROBLEM TRAITS
          </Typography>
          <Box display="flex" flexDirection="column">
            {PROBLEM_TRAITS.map(tr => (
              <Box key={tr.id} mb={0.5}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={selected.includes(tr.id)}
                      onChange={() => toggleTrait(tr.id)}
                      color="secondary"
                    />
                  }
                  label={
                    <Box>
                      <Typography variant="body2" style={{ fontWeight: 600 }}>
                        {tr.label}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        {tr.hint}
                      </Typography>
                    </Box>
                  }
                />
              </Box>
            ))}
          </Box>
        </Paper>

        <Paper style={{ padding: 20 }} variant="outlined">
          <Box display="flex" alignItems="center" style={{ gap: 10 }} mb={1}>
            <FontAwesomeIcon icon={faCompass} style={{ color: "#ff9800", fontSize: "1.2rem" }} width="0" />
            <Typography variant="h6" style={{ fontWeight: 700 }}>
              Recommended Strategy: {advice.strategy}
            </Typography>
            <Chip size="small" color="primary" label={advice.unit} />
          </Box>
          <Typography variant="body2" color="textSecondary" paragraph>
            {advice.reason}
          </Typography>

          <Typography variant="caption" color="textSecondary" style={{ fontWeight: 700 }} display="block" gutterBottom>
            MATCHING LAB SIMULATIONS
          </Typography>
          <Box display="flex" flexWrap="wrap" style={{ gap: 8 }}>
            {advice.recommendedRoutes.map(item => (
              <Button
                key={item.route}
                size="small"
                variant="contained"
                color="secondary"
                onClick={() => navigate(item.route)}
                endIcon={<FontAwesomeIcon icon={faArrowRight} width="0" />}
              >
                {item.name}
              </Button>
            ))}
          </Box>
        </Paper>
      </LabShell>
    </>
  );
};

export default StrategyAdvisorPage;
