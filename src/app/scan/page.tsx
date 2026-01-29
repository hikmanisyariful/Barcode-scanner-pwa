import BarcodeScanner from "@/components/BarcodeScanner";

export default function ScanPage() {
  return (
    <main style={{ padding: 16, fontFamily: "system-ui" }}>
      <h1>Scan</h1>
      <BarcodeScanner />
    </main>
  );
}
