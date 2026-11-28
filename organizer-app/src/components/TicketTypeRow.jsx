import { useState } from "react";
import { Paper, TextField, Button, Typography, Alert } from "@mui/material";
import api from "../api";

export default function TicketTypeRow({ ticketType }) {
  const [form, setForm] = useState({
    name: ticketType.name,
    price: ticketType.price,
    quantity: ticketType.quantity,
  });
  const [sold, setSold] = useState(ticketType.quantity - ticketType.remaining);
  const [message, setMessage] = useState(null);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const save = async () => {
    try {
      const res = await api.put(`/ticket-types/${ticketType._id}`, form);
      setSold(res.data.quantity - res.data.remaining);
      setMessage({ type: "success", text: "Saved" });
    } catch (err) {
      setMessage({ type: "error", text: err.response?.data?.message || "Could not save" });
    }
  };

  return (
    <Paper variant="outlined" sx={{ p: 2, mb: 1 }}>
      <TextField name="name" label="Name" value={form.name} onChange={change} size="small" sx={{ mr: 1, mb: 1 }} />
      <TextField name="price" label="Price (EGP)" type="number" value={form.price} onChange={change} size="small" sx={{ mr: 1, mb: 1, width: 130 }} />
      <TextField name="quantity" label="Quantity" type="number" value={form.quantity} onChange={change} size="small" sx={{ mr: 1, mb: 1, width: 120 }} />
      <Button variant="outlined" onClick={save}>Save</Button>
      <Typography variant="body2" color="text.secondary">{sold} sold</Typography>
      {message && <Alert severity={message.type} sx={{ mt: 1 }}>{message.text}</Alert>}
    </Paper>
  );
}
