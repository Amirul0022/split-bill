
"use client";
import { useEffect, useState } from "react";
import { request } from "../lib/api";
import Tandai from "../components/Tandai";

const rp = (n) => "Rp" + n.toLocaleString("id-ID");
const cell = { border: "1px solid #ccc", padding: 6, textAlign: "left" };

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    request("/api/reports/summary")
      .then((res) => {
        if (!res.ok) throw new Error();
        return res.json();
      })
      .then(setData)
      .catch(() => setError("Gagal mengambil data dari API."));
  }, []);

  const download = async () => {
    try {
      const res = await request("/api/reports/csv");
      if (!res.ok) throw new Error();
      const link = document.createElement("a");
      link.href = URL.createObjectURL(await res.blob());
      link.download = "laporan.csv";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    } catch {
      setError("Gagal mengunduh laporan.");
    }
  };

  if (error) return <p>{error}</p>;
  if (!data) return <p>Memuat data...</p>;

  return (
    <>
      <h1><Tandai>Dashboard</Tandai></h1>
      <ul>
        <li>Jumlah tagihan: {data.bill_count}</li>
        <li>Total pengeluaran: {rp(data.total)}</li>
        <li>Rata-rata per tagihan: {rp(data.average)}</li>
        <li>Tagihan terbesar: {rp(data.highest)}</li>
      </ul>

      <h2>Total bagian per anggota</h2>
      <ul>
        {Object.entries(data.members).map(([name, amount]) => (
          <li key={name}>{name}: {rp(amount)}</li>
        ))}
      </ul>

      <h2>Laporan tagihan</h2>
      <table style={{ borderCollapse: "collapse", width: "100%" }}>
        <thead>
          <tr><th style={cell}>Judul</th><th style={cell}>Pembayar</th><th style={cell}>Total</th></tr>
        </thead>
        <tbody>
          {data.bills.map((b) => (
            <tr key={b.id}>
              <td style={cell}>{b.title}</td><td style={cell}>{b.payer}</td><td style={cell}>{rp(b.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p><button onClick={download}>Unduh laporan CSV</button></p>
    </>
  );
}
