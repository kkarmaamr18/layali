import { useEffect, useState } from "react";
import { Box, Typography, TextField, Button, Paper, Alert, CircularProgress } from "@mui/material";
import api from "../api";

// Comment list + "add comment" box + "Summarize with AI" button
export default function CommentsSection({ eventId }) {
  const [comments, setComments] = useState([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [summary, setSummary] = useState("");
  const [summarizing, setSummarizing] = useState(false);

  useEffect(() => {
    api.get(`/events/${eventId}/comments`).then((res) => setComments(res.data));
  }, [eventId]);

  const addComment = async (e) => {
    e.preventDefault(); // stop the form from reloading the page
    setError("");
    try {
      const res = await api.post(`/events/${eventId}/comments`, { text });
      setComments([res.data, ...comments]); // put the new comment on top
      setText("");
    } catch (err) {
      setError(err.response?.data?.message || "Could not add comment");
    }
  };

  const summarize = async () => {
    setSummarizing(true);
    setError("");
    try {
      const res = await api.get(`/events/${eventId}/summary`);
      setSummary(res.data.summary);
    } catch (err) {
      setError(err.response?.data?.message || "Could not summarize comments");
    }
    setSummarizing(false);
  };

  return (
    <Box sx={{ mt: 4 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
        <Typography variant="h5" sx={{ fontWeight: 600 }}>Comments ({comments.length})</Typography>
        <Button variant="outlined" onClick={summarize} disabled={summarizing || comments.length === 0}>
          {summarizing ? <CircularProgress size={20} /> : "Summarize with AI"}
        </Button>
      </Box>

      {summary && (
        <Alert severity="info" sx={{ mb: 2 }}>
          <strong>AI summary:</strong> {summary}
        </Alert>
      )}
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Box component="form" onSubmit={addComment} sx={{ display: "flex", gap: 1, mb: 2 }}>
        <TextField label="Write a comment" value={text} onChange={(e) => setText(e.target.value)} fullWidth size="small" />
        <Button type="submit" variant="contained" disabled={!text.trim()}>Post</Button>
      </Box>

      {comments.map((c) => (
        <Paper key={c._id} variant="outlined" sx={{ p: 2, mb: 1 }}>
          <Typography sx={{ fontWeight: 600 }}>{c.user?.name}</Typography>
          <Typography variant="body2" color="text.secondary">{new Date(c.createdAt).toLocaleString()}</Typography>
          <Typography sx={{ mt: 1 }}>{c.text}</Typography>
        </Paper>
      ))}
    </Box>
  );
}
