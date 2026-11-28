import { useEffect } from "react";
import { Html5QrcodeScanner } from "html5-qrcode";

// Opens the camera and calls onScan(code) when it reads a QR code.
// The library draws its own camera box inside <div id="qr-reader">.
export default function QrScanner({ onScan }) {
  useEffect(() => {
    const scanner = new Html5QrcodeScanner("qr-reader", { fps: 10, qrbox: 250 }, false);
    scanner.render(
      (decodedText) => onScan(decodedText), // success: a QR code was read
      () => {} // "no QR code in this frame yet": ignore
    );
    // when the component is removed from the page, turn the camera off
    return () => {
      scanner.clear().catch(() => {});
    };
  }, [onScan]);

  return <div id="qr-reader" style={{ maxWidth: 400 }} />;
}
