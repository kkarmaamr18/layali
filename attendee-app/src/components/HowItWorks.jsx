import { Box, Container, Typography } from "@mui/material";

const steps = [
  { number: "1", title: "Find your night", text: "Search by name, category or date and pick the event you like." },
  { number: "2", title: "Book your seat", text: "Choose a ticket type and confirm. The seat is yours right away." },
  { number: "3", title: "Show your code", text: "Each ticket has its own QR code. The organizer scans it at the door." },
];

export default function HowItWorks() {
  return (
    <Box sx={{ backgroundColor: "#1F5C63", color: "#FFFFFF", py: { xs: 6, md: 9 } }}>
      <Container>
        <Typography variant="h3" sx={{ mb: 5, fontSize: { xs: 34, md: 46 } }}>From sofa to front row</Typography>
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" }, gap: 5 }}>
          {steps.map((step) => (
            <Box key={step.number} sx={{ display: "flex", gap: 3 }}>
              <Typography variant="h2" sx={{ color: "secondary.main", fontSize: 72, lineHeight: 0.9 }}>{step.number}</Typography>
              <Box>
                <Typography variant="h5" sx={{ mb: 1 }}>{step.title}</Typography>
                <Typography sx={{ lineHeight: 1.6 }}>{step.text}</Typography>
              </Box>
            </Box>
          ))}
        </Box>
      </Container>
    </Box>
  );
}
