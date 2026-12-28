"use client";
import { useEffect, useState } from "react";
import { request } from "../lib/api";
import BillList from "../components/BillList";
import { Banner } from "../components/Hiasan";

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
      <Banner judul="Daftar Tagihan (CSR)" sub="Data diambil oleh browser setelah halaman tampil (client-side rendering)." />
      {error ? <div className="kartu kosong galat">{error}</div> : bills ? <BillList bills={bills} /> : <div className="kartu kosong">Memuat data...</div>}
    </>
  );
}
