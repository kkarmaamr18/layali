import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Typography, TextField, Button, Alert } from "@mui/material";
import api from "../api";
import AuthLayout from "../components/AuthLayout";

export default function LoginPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await api.post("/auth/login", form);
      if (res.data.user.role !== "organizer") {
        setError("This is an attendee account. Use the attendee app.");
        return;
      }
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <AuthLayout title="Your event, your crowd." text="Sell tickets, follow your bookings and check people in.">
      <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>Organizer log in</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <form onSubmit={submit}>
        <TextField name="email" label="Email" type="email" value={form.email} onChange={change} fullWidth required sx={{ mb: 2 }} />
        <TextField name="password" label="Password" type="password" value={form.password} onChange={change} fullWidth required sx={{ mb: 2 }} />
        <Button type="submit" variant="contained" size="large" fullWidth>Log in</Button>
      </form>
      <Typography sx={{ mt: 2 }}>
        No account? <Link to="/register">Register</Link>
      </Typography>
    </AuthLayout>
  );
}
