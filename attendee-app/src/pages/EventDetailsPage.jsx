import { useCallback, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Box, Typography, Paper, Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Alert } from "@mui/material";
import api from "../api";
import RatingSection from "../components/RatingSection";
import CommentsSection from "../components/CommentsSection";
import FlagOrganizerButton from "../components/FlagOrganizerButton";

export default function EventDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [selected, setSelected] = useState(null); // ticket type chosen for checkout
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");
  const [paying, setPaying] = useState(false); // blocks double-clicks on "Confirm & pay"
  const [loadError, setLoadError] = useState(""); // event missing or server down

  // useCallback keeps the same function until the id changes, so the effect runs once per event
  const loadEvent = useCallback(
    () =>
      api.get(`/events/${id}`)
        .then((res) => setEvent(res.data))
        // 404 = no such event, 400 = the id in the URL isn't even a valid id
        .catch((err) => setLoadError([400, 404].includes(err.response?.status) ? "Event not found" : "Could not load this event")),
    [id]
  );
  useEffect(() => { loadEvent(); }, [loadEvent]);

  // Simulated checkout: confirming = paying. The server decides if tickets are still available.
  const confirmBooking = async () => {
    setPaying(true);
    try {
      await api.post("/bookings", { ticketTypeId: selected._id, qty });
      navigate("/bookings");
    } catch (err) {
      setError(err.response?.data?.message || "Booking failed");
      loadEvent(); // refresh "remaining" so the user sees the real numbers
    }
    setPaying(false);
  };

  if (loadError && !event) return <Alert severity="error">{loadError}</Alert>;
  if (!event) return null; // still loading
  const isOpen = event.status === "active" && new Date(event.date) > new Date();

  return (
    <>
      {event.imageUrl && <Box component="img" src={event.imageUrl} alt={event.title} sx={{ width: "100%", maxHeight: 320, objectFit: "cover", borderRadius: 2 }} />}
      <Typography variant="h4" sx={{ fontWeight: 700, mt: 2 }}>{event.title}</Typography>
      <Typography color="text.secondary">
        {new Date(event.date).toLocaleString()} · {event.venue} · by {event.organizer?.name}
      </Typography>
      <FlagOrganizerButton eventId={event._id} />
      <Typography sx={{ my: 2 }}>{event.description}</Typography>
      {!isOpen && <Alert severity="warning">This event is not open for booking.</Alert>}

      <Typography variant="h5" sx={{ fontWeight: 600, mt: 3, mb: 1 }}>Tickets</Typography>
      {event.ticketTypes.map((t) => (
        <Paper key={t._id} variant="outlined" sx={{ p: 2, mb: 1, display: "flex", alignItems: "center", gap: 2 }}>
          <Box sx={{ flexGrow: 1 }}>
            <Typography sx={{ fontWeight: 600 }}>{t.name}</Typography>
            <Typography color="text.secondary">{t.price} EGP · {t.remaining > 0 ? `${t.remaining} left` : "Sold out"}</Typography>
          </Box>
          <Button variant="contained" color="secondary" disabled={!isOpen || t.remaining === 0}
            onClick={() => { setSelected(t); setQty(1); setError(""); }}>
            Book now
          </Button>
        </Paper>
      ))}

      {/* Person 3: ratings, comments and the AI summary */}
      <RatingSection eventId={event._id} />
      <CommentsSection eventId={event._id} />

      <Dialog open={!!selected} onClose={() => setSelected(null)}>
        <DialogTitle>Checkout · {selected?.name}</DialogTitle>
        <DialogContent>
          {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <TextField label="Quantity" type="number" value={qty} onChange={(e) => setQty(Number(e.target.value))}
            slotProps={{ htmlInput: { min: 1, max: Math.min(10, selected?.remaining || 1) } }} sx={{ mt: 1 }} />
          <Typography variant="h6" sx={{ mt: 2 }}>Total: {(selected?.price || 0) * qty} EGP</Typography>
          <Typography variant="body2" color="text.secondary">Payment is simulated, no card needed.</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelected(null)}>Back</Button>
          <Button variant="contained" color="secondary" onClick={confirmBooking} disabled={paying}>
            {paying ? "Booking..." : "Confirm & pay"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
