import React from "react";
import { Grid, Card, CardContent, Typography } from "@mui/material";
import { useState} from "react";
import { useNavigate } from "react-router-dom";
import { getActivities } from "../services/api"; // Adjust the import path as necessary
import { useEffect } from "react";


function ActivityList() {
  const [activities, setActivities] = useState([]);
  const navigate = useNavigate();
  const fetchActivities = async () => {
    try {
      const response = await getActivities();
      setActivities(response.data);
    }
    catch (error) {
      console.error("Error fetching activities:", error);
    }
  }
  useEffect(() => {
    fetchActivities();
  }, []);
  
  return (
    <Grid container spacing={2}>
  {activities.map((activity) => (
    <Grid item xs={12} sm={6} md={4} key={activity.id}>
      <Card
        sx={{ cursor: "pointer", width: "100%" }}
        onClick={() => navigate(`/activities/${activity.id}`)}
      >
        <CardContent>
          <Typography variant="h5">{activity.type}</Typography>
          <Typography variant="body2" color="text.secondary">
            {activity.duration} minutes
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {activity.calories} caloriesBurned
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {new Date(activity.startTime).toLocaleDateString()}{" "}
            {new Date(activity.startTime).toLocaleTimeString()}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {activity.description}
          </Typography>
        </CardContent>
      </Card>
    </Grid>
  ))}
</Grid>
  );
}

export default ActivityList;
