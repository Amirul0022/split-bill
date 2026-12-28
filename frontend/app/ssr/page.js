import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import BillList from "../components/BillList";
import { Banner } from "../components/Hiasan";

export const dynamic = "force-dynamic";

async function getBills(token) {
  let res;
  try {
    res = await fetch((process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000") + "/api/bills", { cache: "no-store", headers: { Authorization: `Bearer ${token}` } });
  } catch {
    return null;
  }
  if (res.status === 401) redirect("/login");
  return res.ok ? res.json() : null;
}

export default async function SsrPage() {
  const token = (await cookies()).get("token")?.value;
  if (!token) redirect("/login");
  const bills = await getBills(token);
  return (
    <>
      <Banner judul="Daftar Tagihan (SSR)" sub="Data diambil di server sebelum halaman dikirim (server-side rendering)." />
      {bills ? <BillList bills={bills} /> : <div className="kartu kosong galat">Gagal mengambil data dari API.</div>}
    </>
  );
}
