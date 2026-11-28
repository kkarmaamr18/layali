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

  return (
    <>
      <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, flexGrow: 1 }}>My events</Typography>
        <Button variant="contained" component={Link} to="/events/new">New event</Button>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {events.length === 0 && <Typography color="text.secondary">You have no events yet.</Typography>}

      {events.map((event) => (
        <Paper key={event._id} variant="outlined" sx={{ p: 2, mb: 2, display: "flex", alignItems: "center", gap: 2, flexWrap: "wrap" }}>
          {event.imageUrl && (
            <Box component="img" src={event.imageUrl} alt={event.title} sx={{ width: 100, height: 70, objectFit: "cover", borderRadius: 1 }} />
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
