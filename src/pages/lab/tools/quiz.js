import React, { useState, useMemo } from "react";
import {
  Box,
  Typography,
  Paper,
  Button,
  Chip,
  RadioGroup,
  FormControlLabel,
  Radio
} from "@material-ui/core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheckCircle, faTimesCircle, faRedo } from "@fortawesome/free-solid-svg-icons";
import { SEO } from "../../../components";
import { LabShell } from "../../../components/lab/navigation/LabShell";
import { generateQuizQuestions } from "../../../lab/tools/quizGenerator";

const QuizPage = () => {
  const questions = useMemo(() => generateQuizQuestions(), []);
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const current = questions[idx];

  const handleSubmit = () => {
    if (selected === null || submitted) return;
    setSubmitted(true);
    if (selected === current.correctIndex) {
      setScore(s => s + 1);
    }
  };

  const handleNext = () => {
    if (idx + 1 >= questions.length) {
      setFinished(true);
    } else {
      setIdx(i => i + 1);
      setSelected(null);
      setSubmitted(false);
    }
  };

  const handleRestart = () => {
    setIdx(0);
    setSelected(null);
    setSubmitted(false);
    setScore(0);
    setFinished(false);
  };

  return (
    <>
      <SEO subtitle="DAA Quiz Mode" />
      <LabShell currentPath="/lab/tools/quiz" title="Quiz Mode">
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2} flexWrap="wrap">
          <Typography variant="h5" style={{ fontWeight: 700 }}>
            DAA Interactive Quiz Mode
          </Typography>
          <Chip color="secondary" label={`Score: ${score} / ${questions.length}`} />
        </Box>

        {finished ? (
          <Paper style={{ padding: 24, textAlign: "center" }} variant="outlined">
            <Typography variant="h5" gutterBottom style={{ fontWeight: 700 }}>
              Quiz Complete!
            </Typography>
            <Typography variant="h6" color="primary" gutterBottom>
              Final Score: {score} / {questions.length} ({Math.round((score / questions.length) * 100)}%)
            </Typography>
            <Button
              variant="contained"
              color="secondary"
              onClick={handleRestart}
              startIcon={<FontAwesomeIcon icon={faRedo} width="0" />}
            >
              Restart Quiz
            </Button>
          </Paper>
        ) : current ? (
          <Paper style={{ padding: 20 }} variant="outlined">
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
              <Chip size="small" color="primary" label={current.topic} />
              <Typography variant="caption" color="textSecondary">
                Question {idx + 1} of {questions.length}
              </Typography>
            </Box>

            <Typography variant="h6" style={{ fontWeight: 600 }} gutterBottom>
              {current.prompt}
            </Typography>

            <RadioGroup
              value={selected !== null ? String(selected) : ""}
              onChange={e => !submitted && setSelected(Number(e.target.value))}
            >
              {current.options.map((opt, oIdx) => (
                <FormControlLabel
                  key={oIdx}
                  value={String(oIdx)}
                  control={<Radio color="secondary" />}
                  label={opt}
                />
              ))}
            </RadioGroup>

            <Box mt={2} display="flex" style={{ gap: 10 }}>
              {!submitted ? (
                <Button
                  variant="contained"
                  color="secondary"
                  disabled={selected === null}
                  onClick={handleSubmit}
                >
                  Check Answer
                </Button>
              ) : (
                <Button variant="contained" color="primary" onClick={handleNext}>
                  {idx + 1 >= questions.length ? "Finish Quiz" : "Next Question"}
                </Button>
              )}
            </Box>

            {submitted && (
              <Box
                mt={2}
                p={1.5}
                borderRadius={6}
                style={{
                  border: `1px solid ${selected === current.correctIndex ? "#4caf50" : "#ef5350"}`,
                  backgroundColor:
                    selected === current.correctIndex
                      ? "rgba(76, 175, 80, 0.12)"
                      : "rgba(239, 83, 80, 0.12)"
                }}
              >
                <Box display="flex" alignItems="center" style={{ gap: 8 }} mb={0.5}>
                  <FontAwesomeIcon
                    icon={selected === current.correctIndex ? faCheckCircle : faTimesCircle}
                    style={{ color: selected === current.correctIndex ? "#4caf50" : "#ef5350" }}
                    width="0"
                  />
                  <Typography variant="subtitle2" style={{ fontWeight: 700 }}>
                    {selected === current.correctIndex ? "Correct!" : "Incorrect"}
                  </Typography>
                </Box>
                <Typography variant="body2">{current.explanation}</Typography>
              </Box>
            )}
          </Paper>
        ) : null}
      </LabShell>
    </>
  );
};

export default QuizPage;
