"use client";
import { useEffect, useRef, useState } from "react";
import Tandai from "./Tandai";

const LANGKAH = [
  ["Ajak teman", "Catat siapa saja yang ikut makan dan siapa yang bayar dulu."],
  ["Isi pesanan", "Ketuk nama pemesan di tiap menu. Satu menu boleh dibagi ramai-ramai."],
  ["Lihat bagianmu", "Pajak dan diskon dibagi sesuai porsi, lalu muncul siapa transfer ke siapa."],
];
const FITUR = [
  ["Bagi per menu", "Yang tidak ikut pesan tidak ikut bayar.", "🍜"],
  ["Pajak dan diskon", "Dihitung proporsional sampai rupiah terakhir.", "🧮"],
  ["Simpan struk", "Unggah foto struk sebagai bukti.", "🧾"],
  ["Dashboard dan CSV", "Lihat total pengeluaran dan unduh laporannya.", "📊"],
  ["Monitoring langsung", "Kirim pesan ke teman di ruang yang sama.", "💬"],
];
const batas = (n) => Math.min(1, Math.max(0, n));

export default function Cerita() {
  const parallax = useRef(null);
  const pin = useRef(null);
  const geser = useRef(null);
  const rel = useRef(null);
  const [langkah, setLangkah] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    // 0 saat bagian mulai menempel, 1 saat akan lepas
    const maju = (el) => {
      const r = el.getBoundingClientRect();
      return batas(-r.top / Math.max(1, r.height - window.innerHeight));
    };
    const gambar = () => {
      frame = 0;
      const p = parallax.current.getBoundingClientRect();
      parallax.current.style.setProperty("--y", `${p.top + p.height / 2 - window.innerHeight / 2}px`);
      setLangkah(Math.min(2, Math.floor(maju(pin.current) * 3)));
      const lebih = rel.current.scrollWidth - rel.current.parentElement.clientWidth;
      rel.current.style.transform = `translateX(${-maju(geser.current) * Math.max(0, lebih)}px)`;
    };
    const jadwal = () => { frame ||= requestAnimationFrame(gambar); };
    gambar();
    window.addEventListener("scroll", jadwal, { passive: true });
    window.addEventListener("resize", jadwal);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", jadwal);
      window.removeEventListener("resize", jadwal);
    };
  }, []);

  return (
    <div id="cerita">
      <section className="parallax" ref={parallax}>
        {["🪙", "🧾", "🍹", "🍴", "🪙", "🍜"].map((x, i) => (
          <span key={i} aria-hidden="true" className={`melayang m${i}`}>{x}</span>
        ))}
        <h2>Satu struk, <Tandai color="#ff7a59">banyak teman</Tandai>.</h2>
        <p>Tidak perlu lagi hitung manual di grup chat.</p>
      </section>

      <section className="pin" ref={pin}>
        <div className="tempel">
          <div>
            <h2>Cara kerjanya</h2>
            <ol>
              {LANGKAH.map(([judul, isi], i) => (
                <li key={judul} className={i === langkah ? "aktif" : ""}><strong>{judul}</strong><span>{isi}</span></li>
              ))}
            </ol>
          </div>
          <div className="struk contoh" aria-hidden="true">
            <b>Contoh struk</b>
            <div className="baris"><span>Anggota</span><span>Ani, Budi, Citra</span></div>
            <div className={`muncul ${langkah >= 1 ? "ya" : ""}`}>
              <div className="baris"><span>Nasi goreng × 3</span><span>Rp90.000</span></div>
              <div className="baris"><span>Pajak</span><span>Rp9.000</span></div>
            </div>
            <div className={`muncul ${langkah >= 2 ? "ya" : ""}`}>
              <div className="baris total"><span>Per orang</span><span>Rp33.000</span></div>
            </div>
          </div>
        </div>
      </section>

      <section className="geser" ref={geser}>
        <div className="tempel">
          <h2>Yang bisa kamu lakukan</h2>
          <div className="jendela">
            <div className="rel" ref={rel}>
              {FITUR.map(([judul, isi, ikon]) => (
                <article key={judul}><span aria-hidden="true">{ikon}</span><h3>{judul}</h3><p>{isi}</p></article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <p className="penutup"><a href="#" className="tombol mangga">Mulai sekarang ↑</a></p>
    </div>
  );
}
