import BillList from "../components/BillList";

export const dynamic = "force-dynamic";

async function getBills() {
  try {
    const res = await fetch((process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000") + "/api/bills", { cache: "no-store" });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

export default async function SsrPage() {
  const bills = await getBills();
  return (
    <>
      <h1>Daftar Tagihan (SSR)</h1>
      {bills ? <BillList bills={bills} /> : <p>Gagal mengambil data dari API.</p>}
    </>
  );
}
