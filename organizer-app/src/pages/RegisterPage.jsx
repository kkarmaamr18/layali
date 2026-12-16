import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Typography, TextField, Button, Alert } from "@mui/material";
import api from "../api";
import AuthLayout from "../components/AuthLayout";

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const res = await api.post("/auth/register", { ...form, role: "organizer" });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Register failed");
    }
  };

  return (
    <AuthLayout title="Put your event on the map." text="Create an account and start selling tickets today.">
      <Typography variant="h5" sx={{ fontWeight: 700, mb: 2 }}>Create an organizer account</Typography>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <form onSubmit={submit}>
        <TextField name="name" label="Name or company" value={form.name} onChange={change} fullWidth required sx={{ mb: 2 }} />
        <TextField name="email" label="Email" type="email" value={form.email} onChange={change} fullWidth required sx={{ mb: 2 }} />
        <TextField name="password" label="Password" type="password" value={form.password} onChange={change} fullWidth required sx={{ mb: 2 }} />
        <Button type="submit" variant="contained" size="large" fullWidth>Register</Button>
      </form>
      <Typography sx={{ mt: 2 }}>
        Already have an account? <Link to="/login">Log in</Link>
      </Typography>
    </AuthLayout>
  );
}
