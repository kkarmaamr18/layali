import { Box, Paper, Typography } from "@mui/material";

export default function AuthLayout({ title, text, children }) {
  return (
    <Paper variant="outlined" sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, maxWidth: 980, mx: "auto", overflow: "hidden" }}>
      <Box
        sx={{
          minHeight: { xs: 200, md: 540 },
          p: { xs: 3, md: 5 },
          color: "#FFFFFF",
          backgroundImage: "linear-gradient(180deg, rgba(15,31,40,0.9) 0%, rgba(15,31,40,0.1) 65%), url(/hero.svg)",
          backgroundSize: { xs: "cover", md: "cover, auto 130%" },
          backgroundPosition: "right bottom",
        }}
      >
        <Typography variant="h3" sx={{ fontSize: { xs: 32, md: 46 }, lineHeight: 1.1 }}>{title}</Typography>
        <Typography sx={{ mt: 2, fontSize: 18, maxWidth: 320 }}>{text}</Typography>
      </Box>
      <Box sx={{ p: { xs: 3, md: 6 }, alignSelf: "center" }}>{children}</Box>
    </Paper>
  );
}
