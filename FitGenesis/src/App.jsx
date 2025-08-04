import { useDispatch } from "react-redux";
import { Button, Box } from "@mui/material";
import { useContext, useEffect } from "react";
import Dashboard from "./components/Dashboard";
import PostLogout from "./components/PostLogout";
import { setCredentials } from "./store/authSlice";
import { AuthContext } from "react-oauth2-code-pkce";
import { BrowserRouter as Router, Navigate, Route, Routes,} from "react-router-dom";

// Reusable Login Button Component
const LoginButton = ({ logIn }) => (
  <Button
    variant="contained"
    color="error"
    size="large"
    onClick={e => { e.preventDefault(); logIn(); }}
    sx={{px: 5, py: 1.5, fontWeight: "bold", fontSize: "1.2rem", borderRadius: 2, boxShadow: 3,}}
  >
    Login
  </Button>
);

function App() {
  const { token, tokenData, logIn, logOut } = useContext(AuthContext);
  const dispatch = useDispatch();
  useEffect(() => {
    if (token) {
      dispatch(setCredentials({ token, user: tokenData }));
    }
  }, [token, tokenData, dispatch]);

  return (
    <Router>
      <Routes>
        <Route path="/post-logout" element={<PostLogout />} />
        <Route path="/" 
          element={ token ? 
            (
              <Navigate to="/activities" replace />
            ) 
            : 
            (
              <CenteredBox>
                <LoginButton logIn={logIn} />
              </CenteredBox>
            )
          }
        />
        <Route path="*" 
          element={
            <CenteredBox>
              {token ? 
                ( 
                  <Dashboard tokenData={tokenData} logOut={logOut} />
                ) 
                : 
                (
                  <LoginButton logIn={logIn} />
                )
              }
            </CenteredBox>
          }
        />
      </Routes>
    </Router>
  );
}

const CenteredBox = ({ children }) => (
  <Box display="flex" justifyContent="center" alignItems="center" minHeight="80vh" > {children} </Box>
);

export default App;
