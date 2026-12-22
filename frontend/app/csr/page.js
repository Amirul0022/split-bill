"use client";
import { useEffect, useState } from "react";
import BillList from "../components/BillList";

export default function CsrPage() {
  const [bills, setBills] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch((process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000") + "/api/bills")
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
      {error ? <p>{error}</p> : bills ? <BillList bills={bills} /> : <p>Memuat data...</p>}
    </>
  );
}
