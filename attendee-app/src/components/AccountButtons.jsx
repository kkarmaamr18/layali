import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button, Typography } from "@mui/material";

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
    return <Button color="inherit" component={Link} to="/login">Log in</Button>;
  }

  return (
    <>
      <Typography sx={{ mx: 2, display: { xs: "none", sm: "block" } }}>{user.name}</Typography>
      <Button color="inherit" onClick={logout}>Log out</Button>
    </>
  );
}
