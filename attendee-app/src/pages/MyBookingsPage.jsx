import { useEffect, useState } from "react";
import { Paper, Typography, Chip, Button, Box, Alert } from "@mui/material";
import api from "../api";

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState("");

  const loadBookings = () =>
    api.get("/bookings/mine")
      .then((res) => setBookings(res.data))
      .catch((err) => setError(err.response?.data?.message || "Could not load bookings"));
  useEffect(() => { loadBookings(); }, []);

  const cancel = async (id) => {
    if (!window.confirm("Cancel this booking?")) return;
    try {
      await api.patch(`/bookings/${id}/cancel`);
      loadBookings();
    } catch (err) {
      setError(err.response?.data?.message || "Could not cancel");
    }
  };

  return (
    <>
      <Typography variant="h4" gutterBottom sx={{ fontWeight: 700 }}>My bookings</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {bookings.length === 0 && !error && <Typography color="text.secondary">No bookings yet.</Typography>}

      {bookings.map((b) => (
        <Paper key={b._id} variant="outlined" sx={{ p: 2, mb: 2 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>{b.event?.title}</Typography>
            <Chip label={b.status} color={b.status === "booked" ? "success" : "default"} />
          </Box>
          <Typography color="text.secondary">
            {new Date(b.event?.date).toLocaleString()} · {b.event?.venue}
          </Typography>
          <Typography sx={{ mt: 1 }}>{b.qty} × {b.ticketType?.name} · {b.totalPrice} EGP</Typography>

          {/* each ticket has its own code; Person 3 shows it as a QR code */}
          {b.tickets.map((t) => (
            <Typography key={t.code} variant="body2" sx={{ fontFamily: "monospace" }}>
              {t.code} {t.used && "(checked in)"}
            </Typography>
          ))}

          {b.status === "booked" && !b.tickets.some((t) => t.used) && new Date(b.event?.date) > new Date() && (
            <Button color="error" sx={{ mt: 1 }} onClick={() => cancel(b._id)}>Cancel booking</Button>
          )}
        </Paper>
      ))}
    </>
  );
}
