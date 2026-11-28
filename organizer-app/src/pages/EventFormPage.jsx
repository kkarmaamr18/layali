import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Box, Paper, Typography, TextField, Button, MenuItem, Alert } from "@mui/material";
import api from "../api";
import { CATEGORIES } from "../categories";
import TicketTypeRow from "../components/TicketTypeRow";

function toInputDate(value) {
  const date = new Date(value);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

const emptyEvent = { title: "", description: "", category: "", date: "", venue: "", imageUrl: "" };
const emptyTicket = { name: "", price: "", quantity: "" };

export default function EventFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState(emptyEvent);
  const [ticketTypes, setTicketTypes] = useState([]);
  const [newTicket, setNewTicket] = useState(emptyTicket);
  const [message, setMessage] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!isEdit) return;
    api.get(`/events/${id}`).then((res) => {
      const e = res.data;
      setForm({
        title: e.title,
        description: e.description || "",
        category: e.category,
        date: toInputDate(e.date),
        venue: e.venue || "",
        imageUrl: e.imageUrl || "",
      });
      setTicketTypes(e.ticketTypes);
    });
  }, [id, isEdit]);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const changeTicket = (e) => setNewTicket({ ...newTicket, [e.target.name]: e.target.value });

  const uploadImage = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const data = new FormData();
    data.append("image", file);
    setUploading(true);
    try {
      const res = await api.post("/upload", data);
      setForm({ ...form, imageUrl: res.data.url });
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Upload failed" });
    }
    setUploading(false);
  };

  const submit = async (e) => {
    e.preventDefault();
    setMessage(null);
    const body = { ...form, date: new Date(form.date).toISOString() };
    try {
      if (isEdit) {
        await api.put(`/events/${id}`, body);
        setMessage({ type: "success", text: "Event saved" });
      } else {
        const res = await api.post("/events", body);
        navigate(`/events/${res.data._id}/edit`);
      }
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Could not save event" });
    }
  };

  const addTicket = async (e) => {
    e.preventDefault();
    setMessage(null);
    try {
      const res = await api.post(`/events/${id}/ticket-types`, newTicket);
      setTicketTypes([...ticketTypes, res.data]);
      setNewTicket(emptyTicket);
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Could not add ticket type" });
    }
  };

  return (
    <>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 3 }}>{isEdit ? "Edit event" : "New event"}</Typography>
      {message && <Alert severity={message.type} sx={{ mb: 2 }}>{message.text}</Alert>}

      <Paper variant="outlined" sx={{ p: 3, mb: 4 }}>
        <form onSubmit={submit}>
          <TextField name="title" label="Title" value={form.title} onChange={change} fullWidth required sx={{ mb: 2 }} />
          <TextField name="description" label="Description" value={form.description} onChange={change} fullWidth multiline rows={3} sx={{ mb: 2 }} />
          <TextField name="category" label="Category" select value={form.category} onChange={change} fullWidth required sx={{ mb: 2 }}>
            {CATEGORIES.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
          </TextField>
          <TextField name="date" label="Date and time" type="datetime-local" value={form.date} onChange={change} fullWidth required
            slotProps={{ inputLabel: { shrink: true } }} sx={{ mb: 2 }} />
          <TextField name="venue" label="Venue" value={form.venue} onChange={change} fullWidth required sx={{ mb: 2 }} />

          <Box sx={{ mb: 2 }}>
            {form.imageUrl && (
              <Box component="img" src={form.imageUrl} alt="Event" sx={{ width: "100%", maxHeight: 240, objectFit: "cover", borderRadius: 2, mb: 1 }} />
            )}
            <Button variant="outlined" component="label" disabled={uploading}>
              {uploading ? "Uploading..." : form.imageUrl ? "Change image" : "Upload image"}
              <input type="file" accept="image/*" hidden onChange={uploadImage} />
            </Button>
          </Box>

          <Button type="submit" variant="contained">{isEdit ? "Save changes" : "Create event"}</Button>
        </form>
      </Paper>

      {isEdit && (
        <>
          <Typography variant="h5" sx={{ fontWeight: 600, mb: 2 }}>Ticket types</Typography>
          {ticketTypes.length === 0 && <Typography color="text.secondary" sx={{ mb: 2 }}>Add at least one ticket type so attendees can book.</Typography>}
          {ticketTypes.map((t) => <TicketTypeRow key={t._id} ticketType={t} />)}

          <Paper variant="outlined" sx={{ p: 2, mt: 2 }}>
            <form onSubmit={addTicket}>
              <TextField name="name" label="Name (e.g. VIP)" value={newTicket.name} onChange={changeTicket} size="small" required sx={{ mr: 1, mb: 1 }} />
              <TextField name="price" label="Price (EGP)" type="number" value={newTicket.price} onChange={changeTicket} size="small" required sx={{ mr: 1, mb: 1, width: 130 }} />
              <TextField name="quantity" label="Quantity" type="number" value={newTicket.quantity} onChange={changeTicket} size="small" required sx={{ mr: 1, mb: 1, width: 120 }} />
              <Button type="submit" variant="contained">Add ticket type</Button>
            </form>
          </Paper>
        </>
      )}
    </>
  );
}
