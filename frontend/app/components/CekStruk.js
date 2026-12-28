"use client";
import { useState } from "react";
import { api } from "../lib/api";

export default function CekStruk({ billId }) {
  const [total, setTotal] = useState("");
  const [gangguan, setGangguan] = useState(false);
  const [hasil, setHasil] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const cek = async () => {
    setHasil(null);
    setError("");
    if (!(Number(total) > 0)) return setError("Isi total yang tertulis di struk");
    setBusy(true);
    try {
      const query = `receipt_total=${total}&simulate_failures=${gangguan ? 4 : 0}`;
      setHasil(await api(`/api/bills/${billId}/evaluate?${query}`, { method: "POST" }));
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="kartu">
      <h2>Cek total struk (simulasi AI)</h2>
      <label>Total di struk (Rp)
        <input inputMode="numeric" value={total} onChange={(e) => { setTotal(e.target.value.replace(/\D/g, "")); setHasil(null); }} />
      </label>
      <p><label><input type="checkbox" checked={gangguan} onChange={(e) => setGangguan(e.target.checked)} /> Simulasikan layanan gagal (tunggu sekitar 7 detik)</label></p>
      <button type="button" className="tombol" onClick={cek} disabled={busy}>{busy ? "Mengecek..." : "Cek struk"}</button>
      {error && <p role="alert" className="galat">{error}</p>}
      {hasil && (
        <p role="status" className="sukses">
          Nilai {hasil.grade} · kecocokan {Math.round(hasil.similarity_score * 100)}% · {hasil.notes} · sumber: {hasil.source === "fallback" ? "layanan cadangan (fallback)" : "layanan utama"}
        </p>
      )}
    </section>
  );
}
