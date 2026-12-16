import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Box, Button, Typography } from "@mui/material";

export default function AccountButtons() {
  useLocation();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  if (!user) {
    return (
      <Box sx={{ ml: "auto" }}>
        <Button color="inherit" component={Link} to="/login">Log in</Button>
      </Box>
    );
  }

  return (
    <Box component="nav" sx={{ ml: "auto", display: "flex", alignItems: "center", flexWrap: "wrap" }}>
      <Button color="inherit" component={NavLink} to="/">My events</Button>
      <Button color="inherit" component={NavLink} to="/events/new">New event</Button>
      <Button color="inherit" component={NavLink} to="/check-in">Check-in</Button>
      <Typography sx={{ mx: 2, display: { xs: "none", sm: "block" } }}>{user.name}</Typography>
      <Button color="inherit" onClick={logout}>Log out</Button>
    </Box>
  );
}
