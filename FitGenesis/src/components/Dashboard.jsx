import { Card, CardContent, Typography, Button, Avatar, Box } from "@mui/material";
import { Routes, Route } from "react-router";
import ActivityForm from "./ActivityForm";
import ActivityList from "./ActivityList";
import ActivityDetails from "./ActivityDetails";

// Utility function
function stringToColor(string) {
  let hash = 0;
  let i;
  for (i = 0; i < string.length; i++) {
    hash = string.charCodeAt(i) + ((hash << 5) - hash);
  }
  let color = "#";
  for (i = 0; i < 3; i++) {
    const value = (hash >> (i * 8)) & 0xff;
    color += ("00" + value.toString(16)).substr(-2);
  }
  return color;
}

const ActivitiesPage = () => {
  return (
    <Box component="section" sx={{ p: 2, border: '1px dashed grey' }}>
      <ActivityForm onActivitiesAdded={() => window.location.reload()} />
      <ActivityList />
    </Box>
  );
};

const Dashboard = ({ tokenData, logOut }) => {
  const handleLogout = () => {
    logOut();
    window.location.href = "http://localhost:8181/realms/FitGensis-Oauth2/protocol/openid-connect/logout?client_id=oauth2-pkce-client&redirect_uri=http://localhost:5173/post-logout";
  };

  return (
    <>
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
        <Card sx={{ minWidth: 350, maxWidth: 400, boxShadow: 6, borderRadius: 3 }}>
          <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <Avatar sx={{ bgcolor: stringToColor(tokenData.name), width: 64, height: 64, mb: 2 }}>
              {tokenData.name ? tokenData.name[0].toUpperCase() : '?'}
            </Avatar>
            <Typography variant="h5" component="div" gutterBottom>
              Welcome, {tokenData.name}
            </Typography>
            <Typography variant="body1" color="text.secondary" gutterBottom>
              Email: {tokenData.email}
            </Typography>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              User ID: {tokenData.sub}
            </Typography>
            <Button
              variant="contained"
              color="error"
              onClick={handleLogout}
              sx={{ mt: 3, width: '100%' }}
            >
              Logout
            </Button>
          </CardContent>
        </Card>
      </Box>

      {/* Route Handling inside Dashboard (optional) */}
      <Box component="section" sx={{ p: 2, border: '1px dashed grey' }}>
        <Routes>
          <Route path="/activities" element={<ActivitiesPage />} />
          <Route path="/activities/:id" element={<ActivityDetails />} />
        </Routes>
      </Box>
    </>
  );
};

export default Dashboard;