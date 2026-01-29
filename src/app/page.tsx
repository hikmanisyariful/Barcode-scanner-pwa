import Link from "next/link";

export default function Home() {
  return (
    <main style={{ padding: 16, fontFamily: "system-ui" }}>
      <h1>Entry Pass Scanner</h1>
      <p>Simple Next.js PWA + Barcode/QR scanner</p>
      <Link href="/scan">Go to Scan</Link>
    </main>
  );
}
