import { Routes, Route } from "react-router-dom";
import { AppBar, Toolbar, Container } from "@mui/material";
import EventBookingsPage from "./pages/EventBookingsPage";
import CheckInPage from "./pages/CheckInPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import MyEventsPage from "./pages/MyEventsPage";
import EventFormPage from "./pages/EventFormPage";
import AccountButtons from "./components/AccountButtons";
import Logo from "./components/Logo";
import RequireLogin from "./components/RequireLogin";

export default function App() {
  return (
    <>
      <AppBar position="sticky">
        <Container disableGutters>
          <Toolbar sx={{ flexWrap: "wrap", py: 1 }}>
            <Logo />
            <AccountButtons />
          </Toolbar>
        </Container>
      </AppBar>

      <Container sx={{ py: 4 }}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/" element={<RequireLogin><MyEventsPage /></RequireLogin>} />
          <Route path="/events/new" element={<RequireLogin><EventFormPage key="new" /></RequireLogin>} />
          <Route path="/events/:id/edit" element={<RequireLogin><EventFormPage key="edit" /></RequireLogin>} />
          <Route path="/events/:id/bookings" element={<RequireLogin><EventBookingsPage /></RequireLogin>} />
          <Route path="/check-in" element={<RequireLogin><CheckInPage /></RequireLogin>} />
        </Routes>
      </Container>
    </>
  );
}
