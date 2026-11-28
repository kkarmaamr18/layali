import { useCallback, useState } from "react";
import { Box, Typography, TextField, Button, Alert, Paper } from "@mui/material";
import api from "../api";
import QrScanner from "../components/QrScanner";

// The organizer checks attendees in at the door: scan the QR code, or type the ticket code
export default function CheckInPage() {
  const [code, setCode] = useState("");
  const [result, setResult] = useState(null); // { type: "success" | "error", text }
  const [scanning, setScanning] = useState(false);

  // Sends the code to the backend, which marks the ticket as used
  const checkIn = async (ticketCode) => {
    try {
      const res = await api.patch(`/tickets/${ticketCode.trim()}/check-in`);
      const d = res.data;
      setResult({ type: "success", text: `${d.attendee} checked in (${d.ticketType}) for ${d.event}` });
      setCode("");
    } catch (err) {
      setResult({ type: "error", text: err.response?.data?.message || "Check-in failed" });
    }
  };

  // Called by the scanner. useCallback keeps the same function between renders,
  // so the scanner doesn't restart the camera every time this page re-renders.
  const handleScan = useCallback((scannedCode) => {
    setScanning(false); // close the camera after one successful scan
    checkIn(scannedCode);
  }, []);

  const submit = (e) => {
    e.preventDefault();
    checkIn(code);
  };

  return (
    <>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 2 }}>Check in attendees</Typography>

      {result && <Alert severity={result.type} sx={{ mb: 2 }}>{result.text}</Alert>}

      <Paper variant="outlined" sx={{ p: 3, mb: 3 }}>
        <Typography variant="h6" sx={{ mb: 1 }}>Scan QR code</Typography>
        {scanning ? (
          <>
            <QrScanner onScan={handleScan} />
            <Button sx={{ mt: 1 }} onClick={() => setScanning(false)}>Stop camera</Button>
          </>
        ) : (
          <Button variant="contained" onClick={() => { setResult(null); setScanning(true); }}>Open camera</Button>
        )}
      </Paper>

      <Paper variant="outlined" sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ mb: 1 }}>Or type the ticket code</Typography>
        <Box component="form" onSubmit={submit} sx={{ display: "flex", gap: 1 }}>
          <TextField label="Ticket code" value={code} onChange={(e) => setCode(e.target.value)} fullWidth size="small" />
          <Button type="submit" variant="contained" disabled={!code.trim()}>Check in</Button>
        </Box>
      </Paper>
    </>
  );
}
