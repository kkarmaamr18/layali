import { Box, Container, Typography } from "@mui/material";
import Logo from "./Logo";

export default function Footer() {
  return (
    <Box component="footer" sx={{ mt: "auto", backgroundColor: "#0F1F28", color: "#FFFFFF", py: 4 }}>
      <Container sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2, flexWrap: "wrap" }}>
        <Logo />
        <Typography>Tickets for nights worth staying up for.</Typography>
      </Container>
    </Box>
  );
}
