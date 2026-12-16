import { Link } from "react-router-dom";
import { Box, Typography } from "@mui/material";

export default function Logo() {
  return (
    <Box component={Link} to="/" sx={{ display: "flex", alignItems: "center", gap: 1, color: "inherit", textDecoration: "none" }}>
      <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
        <path d="M17 2a11.5 11.5 0 1 0 7 15A9.5 9.5 0 1 1 17 2z" fill="#F0A93B" />
      </svg>
      <Typography component="span" sx={{ fontFamily: '"Bodoni Moda", serif', fontSize: 28, lineHeight: 1 }}>Layali</Typography>
    </Box>
  );
}
