import { Routes, Route, Link } from "react-router-dom";
import { AppBar, Toolbar, Typography, Button, Container } from "@mui/material";
import EventBookingsPage from "./pages/EventBookingsPage";
import CheckInPage from "./pages/CheckInPage";

export default function App() {
  return (
    <>
      <AppBar position="sticky">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700 }}>Tickets · Organizer</Typography>
          <Button color="inherit" component={Link} to="/check-in">Check-in</Button>
        </Toolbar>
      </AppBar>

      <Container sx={{ py: 4 }}>
        <Routes>
          {/* Person 1 adds login, dashboard and event forms here, and links to this page */}
          <Route path="/events/:id/bookings" element={<EventBookingsPage />} />
          <Route path="/check-in" element={<CheckInPage />} />
        </Routes>
      </Container>
    </>
  );
}
