import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Box, Paper, Typography, Button, Chip, Alert } from "@mui/material";
import api from "../api";

export default function MyEventsPage() {
  const [events, setEvents] = useState([]);
  const [error, setError] = useState("");

  const loadEvents = () => {
    api.get("/events/mine")
      .then((res) => setEvents(res.data))
      .catch((err) => setError(err.response?.data?.message || "Could not load events"));
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const cancelEvent = async (event) => {
    if (!window.confirm(`Cancel "${event.title}"? Attendees will see it as cancelled.`)) return;
    try {
      await api.patch(`/events/${event._id}/cancel`);
      loadEvents();
    } catch (err) {
      setError(err.response?.data?.message || "Could not cancel event");
    }
  };

  const upcoming = events.filter((e) => e.status === "active" && new Date(e.date) > new Date()).length;

  return (
    <>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "flex-start",
          minHeight: 300,
          p: { xs: 3, md: 6 },
          mb: 4,
          borderRadius: 1,
          color: "#FFFFFF",
          backgroundImage: "linear-gradient(90deg, rgba(15,31,40,0.92) 0%, rgba(15,31,40,0.2) 70%), url(/hero.svg)",
          backgroundSize: { xs: "cover, auto 180%", sm: "cover" },
          backgroundPosition: "right 70%",
        }}
      >
        <Typography variant="h2" sx={{ fontSize: { xs: 40, md: 58 }, lineHeight: 1.05 }}>My events</Typography>
        <Typography sx={{ mt: 1, mb: 3, fontSize: 19 }}>
          {upcoming === 0 ? "Nothing coming up yet. Time to plan something." : `${upcoming} coming up. Doors open soon.`}
        </Typography>
        <Button variant="contained" color="secondary" size="large" component={Link} to="/events/new">New event</Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {events.length === 0 && <Typography color="text.secondary">You have no events yet.</Typography>}

      {events.map((event) => (
        <Paper key={event._id} variant="outlined" sx={{ p: 2, mb: 2, display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
          {event.imageUrl && (
            <Box component="img" src={event.imageUrl} alt={event.title} sx={{ width: { xs: "100%", sm: 170 }, height: 110, objectFit: "cover", borderRadius: 1 }} />
          )}
          <Box sx={{ flexGrow: 1 }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>{event.title}</Typography>
            <Typography color="text.secondary">
              {new Date(event.date).toLocaleString()} · {event.venue} · {event.category}
            </Typography>
          </Box>
          <Chip label={event.status} color={event.status === "active" ? "success" : "default"} size="small" />
          <Button component={Link} to={`/events/${event._id}/bookings`}>Bookings</Button>
          {event.status === "active" && (
            <>
              <Button component={Link} to={`/events/${event._id}/edit`}>Edit</Button>
              <Button color="error" onClick={() => cancelEvent(event)}>Cancel</Button>
            </>
          )}
        </Paper>
      ))}
    </>
  );
}
