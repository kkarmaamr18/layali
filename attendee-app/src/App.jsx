import { Routes, Route, NavLink, useLocation } from "react-router-dom";
import { AppBar, Toolbar, Button, Box, Container } from "@mui/material";
import EventsPage from "./pages/EventsPage";
import EventDetailsPage from "./pages/EventDetailsPage";
import MyBookingsPage from "./pages/MyBookingsPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import AccountButtons from "./components/AccountButtons";
import Logo from "./components/Logo";
import Hero from "./components/Hero";
import HowItWorks from "./components/HowItWorks";
import Footer from "./components/Footer";

export default function App() {
  const { pathname } = useLocation();
  const isHome = pathname === "/";

  return (
    <>
      <AppBar position="sticky">
        <Container disableGutters>
          <Toolbar sx={{ flexWrap: "wrap", py: 1 }}>
            <Logo />
            <Box component="nav" sx={{ ml: "auto", display: "flex", alignItems: "center", flexWrap: "wrap" }}>
              <Button color="inherit" component={NavLink} to="/">Events</Button>
              <Button color="inherit" component={NavLink} to="/bookings">My bookings</Button>
              <AccountButtons />
            </Box>
          </Toolbar>
        </Container>
      </AppBar>

      {isHome && <Hero />}

      <Container id="events" sx={{ py: { xs: 4, md: 7 }, scrollMarginTop: 64 }}>
        <Routes>
          <Route path="/" element={<EventsPage />} />
          <Route path="/events/:id" element={<EventDetailsPage />} />
          <Route path="/bookings" element={<div className="my-tickets"><MyBookingsPage /></div>} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Routes>
      </Container>

      {isHome && <HowItWorks />}
      <Footer />
    </>
  );
}
