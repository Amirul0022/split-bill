"use client";
import { useEffect, useState } from "react";
import { request } from "../lib/api";
import BillList from "../components/BillList";

export default function CsrPage() {
  const [bills, setBills] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    request("/api/bills")
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(setBills)
      .catch(() => setError("Gagal mengambil data dari API."));
  }, []);

  return (
    <>
      <h1>Daftar Tagihan (CSR)</h1>
      <p>Data diambil oleh browser setelah halaman tampil (client-side rendering).</p>
      {error ? <p>{error}</p> : bills ? <BillList bills={bills} /> : <p>Memuat data...</p>}
    </>
  );
}
