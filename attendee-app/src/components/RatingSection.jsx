import { useEffect, useState } from "react";
import { Box, Typography, Rating, Alert } from "@mui/material";
import api from "../api";

// Shows the event's average rating and lets the attendee give their own (1-5 stars)
export default function RatingSection({ eventId }) {
  const [summary, setSummary] = useState({ average: 0, count: 0 });
  const [myStars, setMyStars] = useState(null);
  const [message, setMessage] = useState({ type: "", text: "" });

  // Load the average, and my own stars if I'm logged in, when the page opens
  useEffect(() => {
    api.get(`/events/${eventId}/ratings`).then((res) => setSummary(res.data));
    if (localStorage.getItem("token")) {
      api.get(`/events/${eventId}/ratings/mine`).then((res) => setMyStars(res.data.stars)).catch(() => {});
    }
  }, [eventId]);

  const rate = async (stars) => {
    if (!stars) return; // clicking the same star again sends null: ignore it
    try {
      await api.post(`/events/${eventId}/ratings`, { stars });
      setMyStars(stars);
      setMessage({ type: "success", text: "Thanks for rating!" });
      const res = await api.get(`/events/${eventId}/ratings`); // refresh the average
      setSummary(res.data);
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Could not save rating" });
    }
  };

  return (
    <Box sx={{ mt: 4 }}>
      <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>Rating</Typography>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
        <Rating value={summary.average} precision={0.1} readOnly />
        <Typography color="text.secondary">
          {summary.count > 0 ? `${summary.average} from ${summary.count} ratings` : "No ratings yet"}
        </Typography>
      </Box>

      <Typography sx={{ mt: 2 }}>Your rating:</Typography>
      <Rating value={myStars} onChange={(e, value) => rate(value)} />
      {message.text && <Alert severity={message.type} sx={{ mt: 1 }}>{message.text}</Alert>}
    </Box>
  );
}
