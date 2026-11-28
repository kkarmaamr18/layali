import { useState } from "react";
import { Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Alert } from "@mui/material";
import api from "../api";

// "Flag organizer" button that opens a small form asking for the reason
export default function FlagOrganizerButton({ eventId }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState({ type: "", text: "" });

  const submit = async () => {
    try {
      await api.post("/flags", { eventId, reason });
      setMessage({ type: "success", text: "Thank you, the organizer was flagged." });
      setReason("");
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Could not flag organizer" });
    }
  };

  const close = () => { setOpen(false); setMessage({ type: "", text: "" }); };

  return (
    <>
      <Button color="error" size="small" onClick={() => setOpen(true)}>Flag organizer</Button>

      <Dialog open={open} onClose={close} fullWidth>
        <DialogTitle>Flag the organizer</DialogTitle>
        <DialogContent>
          {message.text && <Alert severity={message.type} sx={{ mb: 2 }}>{message.text}</Alert>}
          <TextField
            label="What happened? (e.g. cancelled without notice)"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            multiline rows={3} fullWidth sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={close}>Close</Button>
          <Button variant="contained" color="error" onClick={submit} disabled={!reason.trim()}>Submit flag</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
