"use client";
import { useEffect, useState } from "react";
import { request } from "../lib/api";
import Tandai from "../components/Tandai";
import { Avatar, IlustrasiStruk } from "../components/Hiasan";

const rp = (n) => "Rp" + n.toLocaleString("id-ID");

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [unduh, setUnduh] = useState("");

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
    setUnduh("");
    try {
      const res = await request("/api/reports/csv");
      if (!res.ok) throw new Error();
      const link = document.createElement("a");
      link.href = URL.createObjectURL(await res.blob());
      link.download = "laporan.csv";
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    } catch {
      setUnduh("Gagal mengunduh laporan.");
    }
  };

  if (error) return <div className="kartu kosong galat">{error}</div>;
  if (!data) return <div className="kartu kosong">Memuat data...</div>;

  return (
    <>
      <div className="judul-baris">
        <h1><Tandai>Dashboard</Tandai></h1>
        <a className="tombol" href="/bills">+ Tambah tagihan</a>
      </div>

      <div className="ringkas">
        <div className="total-besar">
          <span>Total pengeluaran</span>
          <strong>{rp(data.total)}</strong>
          <span>dari {data.bill_count} tagihan</span>
          <IlustrasiStruk className="banner-gambar" />
        </div>
        {[["Jumlah tagihan", data.bill_count], ["Rata-rata per tagihan", rp(data.average)], ["Tagihan terbesar", rp(data.highest)]].map(([label, nilai]) => (
          <div className="kartu angka" key={label}><span>{label}</span><strong>{nilai}</strong></div>
        ))}
      </div>

      {data.bill_count === 0 ? (
        <div className="kartu kosong">Belum ada tagihan. Tekan “Tambah tagihan” untuk memulai.</div>
      ) : (
        <div className="dua">
          <section className="kartu">
            <h2>Siapa kena berapa?</h2>
            {Object.entries(data.members).map(([name, amount], i) => {
              const persen = data.total ? Math.round((amount / data.total) * 100) : 0;
              return (
                <div className="anggota" key={name}>
                  <Avatar nama={name} i={i} />
                  <div>
                    <div className="baris"><b>{name}</b><span>{rp(amount)} · {persen}%</span></div>
                    <div className="bar"><i style={{ width: `${persen}%` }} /></div>
                  </div>
                </div>
              );
            })}
          </section>
          <section className="kartu">
            <h2>Laporan tagihan</h2>
            <div className="tabel">
              <table>
                <thead><tr><th>Judul</th><th>Pembayar</th><th>Total</th></tr></thead>
                <tbody>
                  {data.bills.map((b) => (
                    <tr key={b.id}><td>{b.title}</td><td>{b.payer}</td><td>{rp(b.total)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
            <button className="tombol garis" onClick={download}>Unduh laporan CSV</button>
            <p role="alert" className="galat">{unduh}</p>
          </section>
        </div>
      )}
    </>
  );
}
