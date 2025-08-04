import React from "react";
import { Box, TextField, Button, FormControl, InputLabel, Select, MenuItem, ListSubheader } from "@mui/material";
import ActivitySelect from "./ActivitySelect";
import { addActivity } from "../services/api";

const ActivityForm = ({ onActivityAdded }) => {
  const [activity, setActivity] = React.useState({
    type: "RUNNING",
    duration: "",
    caloriesBurned: "",
    startTime: "",
    additionalMetrics: {},
  });
  const [errors, setErrors] = React.useState({});

  const validate = () => {
    const newErrors = {};
    if (!activity.duration) newErrors.duration = "Duration is required";
    if (!activity.caloriesBurned) newErrors.caloriesBurned = "Calories burned is required";
    if (!activity.startTime) newErrors.startTime = "Start time is required";
    // Check for empty metric keys
    if (Object.keys(activity.additionalMetrics).some((k) => k === "")) {
      newErrors.metrics = "Metric key cannot be empty";
    }
    // Check for duplicate keys (shouldn't happen, but for safety)
    const keys = Object.keys(activity.additionalMetrics);
    if (new Set(keys).size !== keys.length) {
      newErrors.metrics = "Duplicate metric keys are not allowed";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleMetricChange = (index, field, value) => {
    const entries = Object.entries(activity.additionalMetrics);
    const updatedEntries = [...entries];
    if (field === "key") {
      // Prevent duplicate or empty keys
      if (!value) return;
      if (Object.keys(activity.additionalMetrics).includes(value)) return;
      updatedEntries[index] = [value, updatedEntries[index][1]];
    } else {
      updatedEntries[index] = [updatedEntries[index][0], value];
    }
    setActivity({
      ...activity,
      additionalMetrics: Object.fromEntries(updatedEntries),
    });
  };

  const handleAddMetric = () => {
    // Prevent adding if there's already an empty key
    if (Object.keys(activity.additionalMetrics).includes("")) return;
    setActivity({
      ...activity,
      additionalMetrics: {
        ...activity.additionalMetrics,
        "": "",
      },
    });
  };

  const handleRemoveMetric = (keyToRemove) => {
    const updatedMetrics = { ...activity.additionalMetrics };
    delete updatedMetrics[keyToRemove];
    setActivity({
      ...activity,
      additionalMetrics: updatedMetrics,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    try {
      const metricsWithNumbers = Object.fromEntries(
        Object.entries(activity.additionalMetrics).map(([key, val]) => [
          key,
          isNaN(val) ? val : parseFloat(val),
        ])
      );

      await addActivity({
        ...activity,
        duration: parseFloat(activity.duration),
        caloriesBurned: parseFloat(activity.caloriesBurned),
        additionalMetrics: metricsWithNumbers,
      });

      onActivityAdded();
      setActivity({
        type: "RUNNING",
        duration: "",
        caloriesBurned: "",
        startTime: "",
        additionalMetrics: {},
      });
      setErrors({});
    } catch (error) {
      console.error("Error submitting form:", error);
    }
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{ p: 2, border: "1px solid grey", borderRadius: 2, boxShadow: 3 }}
    >
      {/* Activity Type */}
      <ActivitySelect
        value={activity.type}
        onChange={(e) => setActivity({ ...activity, type: e.target.value })}
      />

      {/* Duration */}
      <TextField
        fullWidth
        label="Duration (minutes)"
        type="number"
        value={activity.duration}
        onChange={(e) => setActivity({ ...activity, duration: e.target.value })}
        sx={{ mb: 2 }}
        error={!!errors.duration}
        helperText={errors.duration}
      />

      {/* Calories Burned */}
      <TextField
        fullWidth
        label="Calories Burned"
        type="number"
        value={activity.caloriesBurned}
        onChange={(e) =>
          setActivity({ ...activity, caloriesBurned: e.target.value })
        }
        sx={{ mb: 2 }}
        error={!!errors.caloriesBurned}
        helperText={errors.caloriesBurned}
      />

      {/* Additional Metrics */}
      <Box sx={{ mb: 2 }}>
        {Object.entries(activity.additionalMetrics).map(
          ([key, value], index) => (
            <Box key={index} display="flex" gap={1} mb={1}>
              <TextField
                label="Metric Key"
                value={key}
                onChange={(e) =>
                  handleMetricChange(index, "key", e.target.value)
                }
                fullWidth
                error={!!errors.metrics && key === ""}
                helperText={key === "" && errors.metrics ? errors.metrics : ""}
              />
              <TextField
                label="Metric Value"
                value={value}
                onChange={(e) =>
                  handleMetricChange(index, "value", e.target.value)
                }
                fullWidth
              />
              <Button onClick={() => handleRemoveMetric(key)} color="error">
                X
              </Button>
            </Box>
          )
        )}
        <Button variant="outlined" onClick={handleAddMetric} fullWidth>
          + Add Metric
        </Button>
        {errors.metrics && (
          <Box color="error.main" mt={1} fontSize={14}>
            {errors.metrics}
          </Box>
        )}
      </Box>

      {/* Start Time */}
      <TextField
        fullWidth
        label="Start Time"
        type="datetime-local"
        value={activity.startTime}
        onChange={(e) =>
          setActivity({ ...activity, startTime: e.target.value })
        }
        sx={{ mb: 2 }}
        InputLabelProps={{ shrink: true }}
        error={!!errors.startTime}
        helperText={errors.startTime}
      />

      {/* Submit Button */}
      <Button type="submit" variant="contained" color="primary" fullWidth>
        Add Activity
      </Button>
    </Box>
  );
};

export default ActivityForm;
