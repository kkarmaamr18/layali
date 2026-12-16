import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Typography, Table, TableHead, TableRow, TableCell, TableBody, Paper, Chip, Alert } from "@mui/material";
import api from "../api";
import FlagAttendeeButton from "../components/FlagAttendeeButton";

export default function EventBookingsPage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get(`/events/${id}/bookings`)
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || "Could not load bookings"));
  }, [id]);

  if (error) return <Alert severity="error">{error}</Alert>;
  if (!data) return null;

  const active = data.bookings.filter((b) => b.status === "booked");
  const sold = active.reduce((sum, b) => sum + b.qty, 0);
  const checkedIn = active.reduce((sum, b) => sum + b.tickets.filter((t) => t.used).length, 0);
  const eventIsOver = new Date(data.event.date) < new Date();

  return (
    <>
      <Typography variant="h4" sx={{ fontWeight: 700 }}>{data.event.title}</Typography>
      <Typography color="text.secondary" sx={{ mb: 2 }}>
        {sold} tickets sold · {checkedIn} checked in · {data.bookings.length} bookings
      </Typography>

      <Paper variant="outlined">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Attendee</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Ticket</TableCell>
              <TableCell>Qty</TableCell>
              <TableCell>Checked in</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Flags</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data.bookings.map((b) => (
              <TableRow key={b._id}>
                <TableCell>{b.attendee?.name}</TableCell>
                <TableCell>{b.attendee?.email}</TableCell>
                <TableCell>{b.ticketType?.name}</TableCell>
                <TableCell>{b.qty}</TableCell>
                <TableCell>{b.tickets.filter((t) => t.used).length} / {b.qty}</TableCell>
                <TableCell><Chip size="small" label={b.status} color={b.status === "booked" ? "success" : "default"} /></TableCell>
                <TableCell>
                  {b.attendee?.flagCount || 0}{" "}
                  {/* Person 3: a no-show = event is over, booking still active, no ticket checked in */}
                  {eventIsOver && b.status === "booked" && !b.tickets.some((t) => t.used) && (
                    <FlagAttendeeButton
                      eventId={data.event._id}
                      attendee={b.attendee}
                      onFlagged={() => api.get(`/events/${id}/bookings`).then((res) => setData(res.data))}
                    />
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </>
  );
}
