import { useState } from "react";
import { Button, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Alert } from "@mui/material";
import api from "../api";

// "Flag" button in the attendee list, for attendees who booked but did not show up
export default function FlagAttendeeButton({ eventId, attendee, onFlagged }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("Booked a ticket but did not show up");
  const [message, setMessage] = useState({ type: "", text: "" });

  const submit = async () => {
    try {
      await api.post("/flags", { eventId, attendeeId: attendee._id, reason });
      setMessage({ type: "success", text: `${attendee.name} was flagged.` });
      onFlagged(); // tell the page to reload, so the flag count is up to date
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Could not flag attendee" });
    }
  };

  const close = () => { setOpen(false); setMessage({ type: "", text: "" }); };

  return (
    <>
      <Button color="error" size="small" onClick={() => setOpen(true)}>Flag</Button>

      <Dialog open={open} onClose={close} fullWidth>
        <DialogTitle>Flag {attendee.name}</DialogTitle>
        <DialogContent>
          {message.text && <Alert severity={message.type} sx={{ mb: 2 }}>{message.text}</Alert>}
          <TextField label="Reason" value={reason} onChange={(e) => setReason(e.target.value)} multiline rows={2} fullWidth sx={{ mt: 1 }} />
        </DialogContent>
        <DialogActions>
          <Button onClick={close}>Close</Button>
          <Button variant="contained" color="error" onClick={submit} disabled={!reason.trim()}>Submit flag</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
