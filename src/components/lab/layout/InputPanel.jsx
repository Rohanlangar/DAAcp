import React, { useState, useEffect } from "react";
import {
  Paper,
  Box,
  Typography,
  Tabs,
  Tab,
  Slider,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
  makeStyles
} from "@material-ui/core";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRandom, faCheck, faExclamationTriangle } from "@fortawesome/free-solid-svg-icons";

const useStyles = makeStyles(theme => ({
  panel: {
    padding: theme.spacing(1.5, 2),
    marginBottom: theme.spacing(1.5),
    border: `1px solid ${theme.palette.divider}`
  },
  warningBox: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    marginTop: theme.spacing(1),
    padding: theme.spacing(0.75, 1.25),
    borderRadius: 6,
    backgroundColor:
      theme.palette.type === "dark" ? "rgba(255, 152, 0, 0.14)" : "rgba(255, 152, 0, 0.12)",
    color: theme.palette.type === "dark" ? "#ffb74d" : "#e65100"
  },
  errorText: {
    marginTop: theme.spacing(0.75),
    color: theme.palette.error.main
  }
}));

export const InputPanel = ({ plugin, currentInput, computeError, onApplyInput }) => {
  const classes = useStyles();
  const { meta, inputConfig, generateInput } = plugin;

  const [mode, setMode] = useState(0); // 0=Preset, 1=Random, 2=Custom
  const [size, setSize] = useState(meta.defaultSize || 8);
  const [presetId, setPresetId] = useState(
    meta.presets && meta.presets[0] ? meta.presets[0].id : ""
  );
  const [customText, setCustomText] = useState("");
  const [customError, setCustomError] = useState("");

  useEffect(() => {
    if (currentInput && inputConfig && inputConfig.formatInput) {
      setCustomText(inputConfig.formatInput(currentInput));
    }
  }, [currentInput, inputConfig]);

  const handleRandomRun = () => {
    setCustomError("");
    const next = generateInput({ size });
    onApplyInput(next, true);
  };

  const handlePresetSelect = id => {
    setPresetId(id);
    const chosen = (meta.presets || []).find(p => p.id === id);
    if (chosen) {
      setCustomError("");
      onApplyInput(chosen.input, false);
    }
  };

  const handleApplyCustom = () => {
    if (!inputConfig || !inputConfig.parseCustom) return;
    const parsed = inputConfig.parseCustom(customText);
    if (!parsed.valid) {
      setCustomError(parsed.error || "Invalid custom input.");
      return;
    }
    setCustomError("");
    onApplyInput(parsed.value, false);
  };

  const atSizeCap = size >= meta.maxInputSize;

  return (
    <Paper className={classes.panel} elevation={1}>
      <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap">
        <Tabs
          value={mode}
          onChange={(_, v) => setMode(v)}
          indicatorColor="secondary"
          textColor="secondary"
        >
          <Tab label="Preset" style={{ minWidth: 85 }} />
          <Tab label="Random" style={{ minWidth: 85 }} />
          <Tab label="Custom" style={{ minWidth: 85 }} />
        </Tabs>

        <Chip
          size="small"
          variant="outlined"
          label={`Max n = ${meta.maxInputSize}`}
          color={atSizeCap ? "secondary" : "default"}
        />
      </Box>

      <Box mt={1.5}>
        {mode === 0 && (
          <Box display="flex" alignItems="center" flexWrap="wrap" style={{ gap: 12 }}>
            <FormControl variant="outlined" size="small" style={{ minWidth: 260, flexGrow: 1 }}>
              <InputLabel>Select Preset Instance</InputLabel>
              <Select
                label="Select Preset Instance"
                value={presetId}
                onChange={e => handlePresetSelect(e.target.value)}
              >
                {(meta.presets || []).map(p => (
                  <MenuItem key={p.id} value={p.id}>
                    {p.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            {meta.presets && (
              <Typography variant="caption" color="textSecondary">
                {((meta.presets.find(p => p.id === presetId) || {}).description) || ""}
              </Typography>
            )}
          </Box>
        )}

        {mode === 1 && (
          <Box display="flex" alignItems="center" flexWrap="wrap" style={{ gap: 16 }}>
            <Box flexGrow={1} minWidth={200} maxWidth={360}>
              <Typography variant="caption" color="textSecondary">
                {(inputConfig && inputConfig.sizeLabel) || "Input Size"}: <strong>{size}</strong>
              </Typography>
              <Slider
                value={size}
                min={meta.minSize || 2}
                max={meta.maxInputSize}
                step={1}
                valueLabelDisplay="auto"
                color="secondary"
                onChange={(_, v) => setSize(v)}
              />
            </Box>
            <Button
              variant="contained"
              color="secondary"
              size="small"
              onClick={handleRandomRun}
              startIcon={<FontAwesomeIcon icon={faRandom} width="0" />}
            >
              Generate & Play
            </Button>
          </Box>
        )}

        {mode === 2 && (
          <Box>
            <Box display="flex" alignItems="flex-start" style={{ gap: 10 }}>
              <TextField
                fullWidth
                size="small"
                variant="outlined"
                value={customText}
                onChange={e => setCustomText(e.target.value)}
                placeholder={(inputConfig && inputConfig.customPlaceholder) || ""}
                helperText={(inputConfig && inputConfig.customHelp) || ""}
              />
              <Button
                variant="contained"
                color="secondary"
                size="medium"
                onClick={handleApplyCustom}
                startIcon={<FontAwesomeIcon icon={faCheck} width="0" />}
                style={{ whiteSpace: "nowrap", height: 40 }}
              >
                Apply
              </Button>
            </Box>
          </Box>
        )}

        {mode === 1 && atSizeCap && (
          <div className={classes.warningBox}>
            <FontAwesomeIcon icon={faExclamationTriangle} width="0" />
            <Typography variant="caption">
              Input size cap reached (n = {meta.maxInputSize}) to keep step animation responsive.
            </Typography>
          </div>
        )}

        {(customError || computeError) && (
          <Typography variant="caption" className={classes.errorText} display="block">
            {customError || computeError}
          </Typography>
        )}
      </Box>
    </Paper>
  );
};
