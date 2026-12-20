import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Paper, Typography, Chip, Button, Box, Alert } from "@mui/material";
import { QRCodeSVG } from "qrcode.react";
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
            <Typography
              variant="h6"
              component={Link}
              to={`/events/${b.event?._id}`}
              sx={{ fontWeight: 600, color: "inherit" }}
            >
              {b.event?.title}
            </Typography>
            <Chip label={b.status} color={b.status === "booked" ? "success" : "default"} />
          </Box>
          <Typography color="text.secondary">
            {new Date(b.event?.date).toLocaleString()} · {b.event?.venue}
          </Typography>
          <Typography sx={{ mt: 1 }}>{b.qty} × {b.ticketType?.name} · {b.totalPrice} EGP</Typography>

          {b.event?.status === "cancelled" && (
            <Alert severity="warning" sx={{ mt: 1 }}>The organizer cancelled this event.</Alert>
          )}

          {/* each ticket has its own code, shown as a QR code the organizer scans at the door */}
          {b.status === "booked" && (
            <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap", mt: 2 }}>
              {b.tickets.map((t) => (
                <Box key={t.code} sx={{ width: 160, textAlign: "center", opacity: t.used ? 0.4 : 1 }}>
                  <QRCodeSVG value={t.code} size={120} />
                  <Typography variant="caption" sx={{ display: "block", fontFamily: "monospace", wordBreak: "break-all" }}>
                    {t.code}
                  </Typography>
                  {t.used && <Chip size="small" label="Checked in" />}
                </Box>
              ))}
            </Box>
          )}

          {b.status === "booked" && !b.tickets.some((t) => t.used) && new Date(b.event?.date) > new Date() && (
            <Button color="error" sx={{ mt: 1 }} onClick={() => cancel(b._id)}>Cancel booking</Button>
          )}
        </Paper>
      ))}
    </>
  );
}
