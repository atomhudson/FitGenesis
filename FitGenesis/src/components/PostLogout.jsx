import { Box, Card, CardContent, Typography, Button } from "@mui/material";
import { useNavigate } from "react-router-dom";

const PostLogout = () => {
  const navigate = useNavigate();
  return (
    <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
      <Card sx={{ minWidth: 350, maxWidth: 400, boxShadow: 6, borderRadius: 3 }}>
        <CardContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <Typography variant="h5" component="div" gutterBottom color="error">
            You have been logged out
          </Typography>
          <Typography variant="body1" color="text.secondary" gutterBottom>
            Thank you for using FitGenesis!
          </Typography>
          <Button 
            variant="contained" 
            color="primary" 
            sx={{ mt: 3, width: '100%' }}
            onClick={() => navigate("/")}
          >
            Return to Home
          </Button>
        </CardContent>
      </Card>
    </Box>
  );
};

export default PostLogout; 