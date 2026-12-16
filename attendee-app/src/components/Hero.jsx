import { Link } from "react-router-dom";
import { Box, Button, Container, Typography } from "@mui/material";

export default function Hero() {
  return (
    <Box
      sx={{
        color: "#FFFFFF",
        backgroundColor: "#0F1F28",
        backgroundImage: {
          xs: "url(/hero.svg)",
          sm: "linear-gradient(90deg, rgba(15,31,40,0.92) 0%, rgba(15,31,40,0.6) 40%, rgba(15,31,40,0) 65%), url(/hero.svg)",
        },
        backgroundSize: { xs: "auto 400px", sm: "cover" },
        backgroundRepeat: "no-repeat",
        backgroundPosition: "right bottom",
      }}
    >
      <Container sx={{ minHeight: { xs: 800, sm: 620 }, display: "flex", flexDirection: "column", justifyContent: { xs: "flex-start", sm: "center" }, alignItems: "flex-start", py: 6 }}>
        <Typography variant="h1" sx={{ fontSize: { xs: 52, sm: 72, md: 92 }, lineHeight: 1, textTransform: "uppercase" }}>
          Cairo<br />stays up<br />
          <Box component="span" sx={{ color: "secondary.main", fontStyle: "italic" }}>late.</Box>
        </Typography>
        <Typography sx={{ mt: 3, mb: 4, maxWidth: 400, fontSize: 20, lineHeight: 1.5 }}>
          Concerts, food festivals, film nights and talks. Book in a minute and show your QR code at the door.
        </Typography>
        <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
          <Button href="#events" variant="contained" color="secondary" size="large" sx={{ px: 4 }}>Browse events</Button>
          <Button component={Link} to="/bookings" variant="outlined" color="inherit" size="large" sx={{ px: 4 }}>My bookings</Button>
        </Box>
      </Container>
    </Box>
  );
}
