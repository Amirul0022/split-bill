"use client";
import { useEffect, useState } from "react";
import { api, request } from "../lib/api";
import { Avatar, Banner } from "../components/Hiasan";
import CekStruk from "../components/CekStruk";

const emptyItem = { name: "", price: "", quantity: 1, members: [] };
const emptyForm = { title: "", members: [], payer: "", tax: 0, discount: 0, items: [emptyItem] };
const LANGKAH = ["Anggota", "Menu", "Pajak"];
const rp = (n) => "Rp" + n.toLocaleString("id-ID");
const digit = (v) => v.replace(/\D/g, "");

export default function BillsPage() {
  const [bills, setBills] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [draft, setDraft] = useState("");
  const [step, setStep] = useState(0);
  const [editId, setEditId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [version, setVersion] = useState(0);
  const [receipt, setReceipt] = useState("");
  const names = form.members;

  const run = (task) => { setError(""); return task().catch((e) => setError(e.message)); };
  const load = () => run(async () => setBills(await api("/api/bills")));
  useEffect(() => { load(); }, []);

  // foto struk diambil dengan token, tidak bisa lewat <img src> biasa
  const detailId = detail?.id;
  useEffect(() => {
    setReceipt("");
    if (!detailId) return;
    let url = "";
    let cancelled = false;
    run(async () => {
      const res = await request(`/api/bills/${detailId}/receipt`);
      if (!res.ok) return;
      const blob = await res.blob();
      if (cancelled) return;
      url = URL.createObjectURL(blob);
      setReceipt(url);
    });
    return () => { cancelled = true; URL.revokeObjectURL(url); };
  }, [detailId, version]);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const setItem = (index, key, value) =>
    set("items", form.items.map((it, i) => (i === index ? { ...it, [key]: value } : it)));
  const reset = () => { setForm(emptyForm); setEditId(null); setStep(0); setDraft(""); setError(""); };
  const keAtas = () => window.scrollTo({ top: 0 });
  const show = (id) => run(async () => { setMessage(""); setDetail(await api(`/api/bills/${id}`)); keAtas(); });

  // gabungkan nama yang masih ada di kotak isian
  const denganDraft = () => {
    const nama = draft.trim();
    if (!nama) return names;
    if (names.some((n) => n.toLowerCase() === nama.toLowerCase())) return names;
    return [...names, nama];
  };
  const tambahNama = () => {
    const nama = draft.trim();
    if (nama && names.some((n) => n.toLowerCase() === nama.toLowerCase())) return setError("Nama itu sudah ada");
    set("members", denganDraft());
    setDraft("");
    setError("");
  };
  const buangNama = (nama) => setForm((f) => ({
    ...f,
    members: f.members.filter((n) => n !== nama),
    payer: f.payer === nama ? "" : f.payer,
    items: f.items.map((it) => ({ ...it, members: it.members.filter((m) => m !== nama) })),
  }));

  const submit = (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    if (step === 0) {
      const semua = denganDraft();
      set("members", semua);
      setDraft("");
      if (form.title.trim().length < 3) return setError("Judul minimal 3 huruf");
      if (semua.length < 2) return setError("Tambahkan minimal 2 anggota");
      if (!semua.includes(form.payer)) return setError("Pilih siapa yang bayar dulu");
      return setStep(1);
    }
    if (step === 1) {
      const i = form.items.findIndex((it) => !it.name.trim() || !(Number(it.price) > 0) || !(Number(it.quantity) > 0) || it.members.length === 0);
      if (i >= 0) return setError(`Lengkapi Menu ${i + 1}: nama, harga, jumlah, dan pemesan`);
      return setStep(2);
    }
    setBusy(true);
    run(async () => {
      const body = {
        title: form.title, payer: form.payer, members: names,
        tax: Number(form.tax), discount: Number(form.discount),
        items: form.items.map((it) => ({
          name: it.name, price: Number(it.price), quantity: Number(it.quantity),
          members: it.members.filter((m) => names.includes(m)),
        })),
      };
      const saved = await api(editId ? `/api/bills/${editId}` : "/api/bills", {
        method: editId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      setDetail(saved);
      reset();
      setMessage("Tagihan tersimpan");
      keAtas();
      load();
    }).finally(() => setBusy(false));
  };

  const edit = () => {
    setForm({ ...detail, members: Object.keys(detail.totals) });
    setEditId(detail.id);
    setStep(0);
    setDetail(null);
    setMessage("");
    keAtas();
  };

  const remove = () => {
    if (!window.confirm("Hapus tagihan ini?")) return;
    run(async () => {
      await api(`/api/bills/${detail.id}`, { method: "DELETE" });
      setDetail(null);
      reset();
      setMessage("Tagihan dihapus");
      load();
    });
  };

  const upload = (file) => {
    if (!file) return;
    run(async () => {
      const data = new FormData();
      data.append("file", file);
      const result = await api(`/api/bills/${detail.id}/receipt`, { method: "POST", body: data });
      setMessage(result.message);
      setVersion(Date.now());
    });
  };

  const subtotal = form.items.reduce((s, it) => s + Number(it.price) * Number(it.quantity), 0);
  const perkiraan = Math.max(0, subtotal + Number(form.tax) - Number(form.discount));
  const status = (
    <>
      {message && <p role="status" className="sukses">{message}</p>}
      {error && <p role="alert" className="galat kotak">{error}</p>}
    </>
  );

  if (detail) {
    return (
      <>
        <Banner judul={detail.title} sub={`Total ${rp(detail.total)}`}>
          <div className="deret">{Object.keys(detail.totals).map((n, i) => <Avatar key={n} nama={n} i={i} />)}</div>
        </Banner>
        {status}
        <button className="tombol garis" onClick={() => { setDetail(null); setMessage(""); setError(""); }}>← Kembali</button>
        <div className="dua">
          <div className="struk">
            <h2>{detail.title}</h2>
            <p className="redup">Dibayar dulu oleh {detail.payer}</p>
            <hr />
            {detail.items.map((it, i) => (
              <div key={i}>
                <div className="baris"><span>{it.quantity} × {it.name}</span><b>{rp(it.price * it.quantity)}</b></div>
                <small>{it.members.join(", ")}</small>
              </div>
            ))}
            <hr />
            <div className="baris"><span>Pajak dan layanan</span><span>{rp(detail.tax)}</span></div>
            <div className="baris"><span>Diskon</span><span>-{rp(detail.discount)}</span></div>
            <div className="baris total"><span>Total</span><span>{rp(detail.total)}</span></div>
            <hr />
            {Object.entries(detail.totals).map(([name, total]) => (
              <div className="baris" key={name}><span>Bagian {name}</span><b>{rp(total)}</b></div>
            ))}
          </div>
          <div>
            <section className="kartu">
              <h2>Siapa transfer ke siapa</h2>
              {Object.entries(detail.totals).filter(([n, t]) => n !== detail.payer && t > 0).map(([name, total]) => (
                <div className="baris" key={name}><span>{name} → {detail.payer}</span><b>{rp(total)}</b></div>
              ))}
            </section>
            <section className="kartu">
              <label>Foto struk (JPG/PNG, maks. 2 MB)
                <input type="file" accept="image/png,image/jpeg" onChange={(e) => { upload(e.target.files[0]); e.target.value = ""; }} />
              </label>
              {receipt && <img src={receipt} alt="Struk" className="foto" />}
            </section>
            <CekStruk key={`${detail.id}-${detail.total}`} billId={detail.id} />
            <div className="deret"><button className="tombol" onClick={edit}>Ubah</button><button className="tombol bahaya" onClick={remove}>Hapus</button></div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Banner judul={editId ? "Ubah tagihan" : "Tagihan baru"} sub={`Langkah ${step + 1} dari 3`} />
      {status}
      <ol className="tahap">
        {LANGKAH.map((l, i) => <li key={l} className={i <= step ? "aktif" : ""} aria-current={i === step ? "step" : undefined}>{l}</li>)}
      </ol>

      <div className="dua form-tagihan">
        <form onSubmit={submit} noValidate>
          {step === 0 && (
            <div className="kartu strip">
              <label>Judul<input value={form.title} maxLength={100} placeholder="Mis. Makan di kantin" onChange={(e) => set("title", e.target.value)} /></label>
              <label htmlFor="nama">Anggota</label>
              <div className="tambah">
                <input id="nama" value={draft} maxLength={50} placeholder="Ketik nama, lalu Tambah" onChange={(e) => setDraft(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); tambahNama(); } }} />
                <button type="button" className="tombol" onClick={tambahNama}>Tambah</button>
              </div>
              <div className="deret">
                {names.map((n, i) => (
                  <button type="button" key={n} className="chip" onClick={() => buangNama(n)} aria-label={`Buang ${n}`}>
                    <Avatar nama={n} i={i} />{n} ✕
                  </button>
                ))}
              </div>
              <p className="label">Siapa yang bayar dulu?</p>
              <div className="deret">
                {names.length === 0 && <span className="redup">Tambahkan anggota dulu.</span>}
                {names.map((n) => <button type="button" key={n} className="chip" aria-pressed={form.payer === n} onClick={() => set("payer", n)}>{n}</button>)}
              </div>
            </div>
          )}

          {step === 1 && (
            <>
              {form.items.map((item, i) => (
                <div className="kartu strip" key={i}>
                  <div className="baris"><h2>Menu {i + 1}</h2>
                    {form.items.length > 1 && <button type="button" className="tautan" onClick={() => set("items", form.items.filter((_, k) => k !== i))}>Buang menu</button>}
                  </div>
                  <label>Nama menu<input value={item.name} maxLength={50} onChange={(e) => setItem(i, "name", e.target.value)} /></label>
                  <div className="harga">
                    <label>Harga satuan<input inputMode="numeric" value={item.price} onChange={(e) => setItem(i, "price", digit(e.target.value))} /></label>
                    <label>Jumlah<input inputMode="numeric" value={item.quantity} onChange={(e) => setItem(i, "quantity", digit(e.target.value))} /></label>
                  </div>
                  <p className="label">Dipesan oleh</p>
                  <div className="deret">
                    {names.map((n) => {
                      const ya = item.members.includes(n);
                      return <button type="button" key={n} className="chip" aria-pressed={ya} onClick={() => setItem(i, "members", ya ? item.members.filter((m) => m !== n) : [...item.members, n])}>{n}</button>;
                    })}
                  </div>
                </div>
              ))}
              <button type="button" className="tombol garis lebar" onClick={() => set("items", [...form.items, emptyItem])}>+ Tambah menu</button>
            </>
          )}

          {step === 2 && (
            <div className="kartu strip">
              <label>Pajak dan layanan (Rp)<input inputMode="numeric" value={form.tax} onChange={(e) => set("tax", digit(e.target.value))} /></label>
              <label>Diskon (Rp)<input inputMode="numeric" value={form.discount} onChange={(e) => set("discount", digit(e.target.value))} /></label>
            </div>
          )}

          <div className="aksi">
            <div><span>Perkiraan total</span><strong>{rp(perkiraan)}</strong></div>
            {step > 0 && <button type="button" className="tombol putih" onClick={() => { setError(""); setStep(step - 1); }}>Kembali</button>}
            {step === 0 && editId && <button type="button" className="tombol putih" onClick={reset}>Batal</button>}
            <button key={step === 2 ? "simpan" : "lanjut"} className="tombol mangga" disabled={busy}>{step < 2 ? "Lanjut" : busy ? "Menyimpan..." : "Simpan"}</button>
          </div>
        </form>

        <aside className="struk pratinjau" aria-label="Pratinjau struk">
          <h2>{form.title || "Judul tagihan"}</h2>
          <p className="redup">{form.payer ? `Dibayar dulu oleh ${form.payer}` : "Pratinjau terisi saat kamu mengetik"}</p>
          <hr />
          {form.items.map((it, i) => (
            <div className="baris" key={i}><span>{it.quantity || 0} × {it.name || "Menu"}</span><b>{rp(Number(it.price) * Number(it.quantity))}</b></div>
          ))}
          <hr />
          <div className="baris"><span>Pajak</span><span>{rp(Number(form.tax))}</span></div>
          <div className="baris"><span>Diskon</span><span>-{rp(Number(form.discount))}</span></div>
          <div className="baris total"><span>Total</span><span>{rp(perkiraan)}</span></div>
          <div className="deret">{names.map((n, i) => <Avatar key={n} nama={n} i={i} />)}</div>
        </aside>
      </div>

      <h2>Tagihanmu</h2>
      {!bills ? <div className="kartu kosong">Memuat data...</div> : bills.length === 0 ? <div className="kartu kosong">Belum ada tagihan.</div> : (
        <ul className="daftar">
          {bills.map((b) => (
            <li key={b.id} className="kartu"><strong>{b.title}</strong><button className="tombol garis" onClick={() => show(b.id)}>Detail</button></li>
          ))}
        </ul>
      )}
    </>
  );
}
