"use client";

import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";

export default function BarcodeScanner() {
  const regionId = "reader";
  const qrRef = useRef<Html5Qrcode | null>(null);

  const scannedOnceRef = useRef(false);
  const stoppingRef = useRef(false);

  const [result, setResult] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // instance dibuat sekali
    qrRef.current = new Html5Qrcode(regionId);

    return () => {
      // cleanup saat unmount
      (async () => {
        try {
          if (qrRef.current?.isScanning) await qrRef.current.stop();
        } catch {}
      })();
    };
  }, []);

  const stop = async () => {
    if (stoppingRef.current) return;
    stoppingRef.current = true;

    try {
      const qr = qrRef.current;
      if (!qr) return;

      if (qr.isScanning) {
        await qr.stop(); // ini yang benar-benar mematikan kamera
      }
      await qr.clear();
    } catch {
      // ignore
    } finally {
      setIsRunning(false);
      setShowCamera(false); // ✅ ini bikin UI kamera “tertutup”
      stoppingRef.current = false;
    }
  };

  const start = async () => {
    setError("");
    setResult("");
    scannedOnceRef.current = false;

    setShowCamera(true); // ✅ tampilkan area kamera
    setIsRunning(true);

    try {
      const qr = qrRef.current;
      if (!qr) return;

      await qr.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 250, height: 250 } },
        async (decodedText) => {
          // ✅ lock biar tidak spam scan
          if (scannedOnceRef.current) return;
          scannedOnceRef.current = true;

          setResult(decodedText);

          // ✅ stop kamera + tutup UI
          await stop();
        },
        () => {
          // abaikan decode errors
        }
      );
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (e: any) {
      setIsRunning(false);
      setShowCamera(false);
      setError(e?.message ?? "Failed to start camera");
    }
  };

  return (
    <div>
      {/* ✅ Unmount kamera kalau tidak scan */}
      {showCamera ? (
        <div
          id={regionId}
          style={{
            width: "100%",
            maxWidth: 420,
            border: "1px solid #ddd",
            borderRadius: 12,
            padding: 8,
          }}
        />
      ) : (
        <div
          style={{
            width: "100%",
            maxWidth: 420,
            border: "1px dashed #bbb",
            borderRadius: 12,
            padding: 16,
            opacity: 0.8,
          }}
        >
          Kamera tidak aktif
        </div>
      )}

      <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
        {!isRunning ? (
          <button onClick={start}>Start Scan</button>
        ) : (
          <button onClick={stop}>Stop</button>
        )}
      </div>

      {result && (
        <p style={{ marginTop: 12 }}>
          <b>Result:</b> {result}
        </p>
      )}

      {error && (
        <p style={{ marginTop: 12, color: "crimson" }}>
          <b>Error:</b> {error}
        </p>
      )}
    </div>
  );
}
