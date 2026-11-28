import { Routes, Route } from "react-router-dom";
import { AppBar, Toolbar, Typography, Container } from "@mui/material";
import EventBookingsPage from "./pages/EventBookingsPage";

export default function App() {
  return (
    <>
      <AppBar position="sticky">
        <Toolbar>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>Tickets · Organizer</Typography>
        </Toolbar>
      </AppBar>

      <Container sx={{ py: 4 }}>
        <Routes>
          {/* Person 1 adds login, dashboard and event forms here, and links to this page */}
          <Route path="/events/:id/bookings" element={<EventBookingsPage />} />
        </Routes>
      </Container>
    </>
  );
}
