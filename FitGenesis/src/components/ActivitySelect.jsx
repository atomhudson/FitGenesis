import React from "react";
import {
  InputLabel,
  MenuItem,
  Select,
  FormControl,
  ListSubheader,
} from "@mui/material";

const activityOptions = [
  {
    category: "Cardio",
    items: [
      "RUNNING",
      "CYCLING",
      "WALKING",
      "SWIMMING",
      "TREADMILL",
      "ELLIPTICAL",
      "STAIR_CLIMBING",
      "SKIPPING",
      "ROWING",
      "SPINNING",
      "JUMP_ROPE",
      "HIGH_INTENSITY_INTERVAL_TRAINING",
    ],
  },
  {
    category: "Strength & Conditioning",
    items: [
      "WEIGHT_LIFTING",
      "CROSSFIT",
      "CALISTHENICS",
      "KICKBOXING",
      "BOXING",
      "MARTIAL_ARTS",
    ],
  },
  {
    category: "Flexibility & Mindfulness",
    items: [
      "YOGA",
      "PILATES",
      "TAI_CHI",
      "STRETCHING",
      "MEDITATION",
      "AEROBICS",
      "ZUMBA",
      "DANCING",
    ],
  },
  {
    category: "Adventure & Outdoor",
    items: [
      "HIKING",
      "ROCK_CLIMBING",
      "SKATEBOARDING",
      "INLINE_SKATING",
      "SKIING",
      "SNOWBOARDING",
      "SURFING",
      "HORSE_RIDING",
      "SCUBA_DIVING",
      "PARAGLIDING",
      "KAYAKING",
      "CANOEING",
      "SAILING",
    ],
  },
  {
    category: "Sports",
    items: [
      "FOOTBALL",
      "CRICKET",
      "BASKETBALL",
      "VOLLEYBALL",
      "BASEBALL",
      "GOLF",
      "HOCKEY",
      "BADMINTON",
      "TENNIS",
      "TABLE_TENNIS",
    ],
  },
  {
    category: "Combat & Target",
    items: ["ARCHERY", "FENCING"],
  },
];

const ActivitySelect = ({ value, onChange }) => {
  // Flatten the options into a single array
  const menuItems = activityOptions.flatMap((group) => [
    <ListSubheader key={group.category}>{group.category}</ListSubheader>,
    ...group.items.map((item) => (
      <MenuItem key={item} value={item}>
        {item
          .replace(/_/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase())}
      </MenuItem>
    )),
  ]);

  return (
    <FormControl fullWidth sx={{ mb: 2 }}>
      <InputLabel id="activity-type-label">Activity Type</InputLabel>
      <Select
        labelId="activity-type-label"
        value={value}
        onChange={onChange}
        label="Activity Type"
      >
        {menuItems}
      </Select>
    </FormControl>
  );
};

export default ActivitySelect;
