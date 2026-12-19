import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Box, Card, CardActionArea, CardMedia, CardContent, Typography, TextField, MenuItem, Chip, Alert } from "@mui/material";
import api from "../api";
import { CATEGORIES } from "../categories";

export default function EventsPage() {
  const [filters, setFilters] = useState({ search: "", category: "", from: "", to: "" });
  const [events, setEvents] = useState([]);
  const [error, setError] = useState("");

  // Re-fetch whenever a filter changes. Wait 300ms so we don't send a request per keystroke.
  useEffect(() => {
    // "ignore" is set when the filters change again: a slow old response must not overwrite newer results
    let ignore = false;
    const timer = setTimeout(() => {
      api.get("/events", { params: filters })
        .then((res) => { if (!ignore) { setEvents(res.data); setError(""); } })
        .catch(() => { if (!ignore) setError("Could not load events. Please try again."); });
    }, 300);
    return () => { ignore = true; clearTimeout(timer); };
  }, [filters]);

  const change = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  return (
    <>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 700 }}>Find your next event</Typography>

      <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", mb: 3 }}>
        <TextField name="search" label="Search" value={filters.search} onChange={change} sx={{ flex: 1, minWidth: 220 }} />
        <TextField name="category" label="Category" select value={filters.category} onChange={change} sx={{ width: 160 }}>
          <MenuItem value="">All</MenuItem>
          {CATEGORIES.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
        </TextField>
        <TextField name="from" label="From" type="date" value={filters.from} onChange={change} slotProps={{ inputLabel: { shrink: true } }} />
        <TextField name="to" label="To" type="date" value={filters.to} onChange={change} slotProps={{ inputLabel: { shrink: true } }} />
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {events.length === 0 && !error && <Typography color="text.secondary">No events match your search.</Typography>}

      <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 3 }}>
        {events.map((event) => (
          <Card key={event._id}>
            <CardActionArea component={Link} to={`/events/${event._id}`}>
              {event.imageUrl && <CardMedia component="img" height="150" image={event.imageUrl} alt={event.title} />}
              <CardContent>
                <Chip label={event.category} size="small" color="primary" variant="outlined" />
                <Typography variant="h6" sx={{ fontWeight: 600, mt: 1 }}>{event.title}</Typography>
                <Typography color="text.secondary">{new Date(event.date).toLocaleString()}</Typography>
                <Typography color="text.secondary">{event.venue}</Typography>
              </CardContent>
            </CardActionArea>
          </Card>
        ))}
      </Box>
    </>
  );
}
