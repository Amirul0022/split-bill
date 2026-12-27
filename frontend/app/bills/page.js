"use client";
import { useEffect, useState } from "react";
import { api, request } from "../lib/api";

const emptyItem = { name: "", price: "", quantity: 1, members: [] };
const emptyForm = { title: "", members: "", payer: "", tax: 0, discount: 0, items: [emptyItem] };
const rp = (n) => "Rp" + n.toLocaleString("id-ID");
const box = { display: "block", width: "100%", padding: 6, margin: "4px 0 10px", boxSizing: "border-box" };

export default function BillsPage() {
  const [bills, setBills] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [message, setMessage] = useState("");
  const [version, setVersion] = useState(0);
  const [receipt, setReceipt] = useState("");
  const names = form.members.split(",").map((n) => n.trim()).filter(Boolean);

  const run = (task) => task().catch((e) => setMessage(e.message));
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

  const set = (key, value) => setForm({ ...form, [key]: value });
  const setItem = (index, key, value) =>
    set("items", form.items.map((it, i) => (i === index ? { ...it, [key]: value } : it)));
  const reset = () => { setForm(emptyForm); setEditId(null); };
  const show = (id) => run(async () => setDetail(await api(`/api/bills/${id}`)));

  const save = (event) => {
    event.preventDefault();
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
      load();
    });
  };

  const edit = () => {
    setForm({ ...detail, members: Object.keys(detail.totals).join(", ") });
    setEditId(detail.id);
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

  const field = (label, value, onChange, type = "text") => (
    <label>
      {label}
      <input style={box} type={type === "angka" ? "text" : type} inputMode={type === "angka" ? "numeric" : undefined} required value={value} onChange={(e) => onChange(type === "angka" ? e.target.value.replace(/\D/g, "") : e.target.value)} />
    </label>
  );

  return (
    <>
      <h1>Tagihan</h1>
      <p role="status">{message}</p>
      <ul>
        {bills.map((b) => (
          <li key={b.id}>
            {b.title} <button onClick={() => show(b.id)}>Detail</button>
          </li>
        ))}
      </ul>

      {detail && (
        <section>
          <h2>{detail.title}</h2>
          <p>Total {rp(detail.total)}, dibayar dulu oleh {detail.payer}</p>
          <ul>
            {Object.entries(detail.totals).map(([name, total]) => (
              <li key={name}>{name}: {rp(total)}{name !== detail.payer && total > 0 && ` (transfer ke ${detail.payer})`}</li>
            ))}
          </ul>
          <button onClick={edit}>Ubah</button> <button onClick={remove}>Hapus</button>
          <p>
            <label>Foto struk (JPG/PNG, maks. 2 MB) <input type="file" accept="image/png,image/jpeg" onChange={(e) => upload(e.target.files[0])} /></label>
          </p>
          {receipt && <img src={receipt} alt="Struk" style={{ maxWidth: "100%" }} />}
        </section>
      )}

      <h2>{editId ? "Ubah tagihan" : "Tambah tagihan"}</h2>
      <form onSubmit={save}>
        {field("Judul", form.title, (v) => set("title", v))}
        {field("Anggota (pisahkan dengan koma)", form.members, (v) => set("members", v))}
        <label>
          Pembayar
          <select style={box} required value={form.payer} onChange={(e) => set("payer", e.target.value)}>
            <option value="">Pilih pembayar</option>
            {names.map((n, i) => <option key={i}>{n}</option>)}
          </select>
        </label>
        {form.items.map((item, i) => (
          <fieldset key={i}>
            <legend>Menu {i + 1}</legend>
            {field("Nama menu", item.name, (v) => setItem(i, "name", v))}
            {field("Harga satuan", item.price, (v) => setItem(i, "price", v), "angka")}
            {field("Jumlah", item.quantity, (v) => setItem(i, "quantity", v), "angka")}
            <p>Dipesan oleh (boleh lebih dari satu):</p>
            {names.map((n, j) => (
              <label key={j} style={{ marginRight: 12 }}>
                <input type="checkbox" checked={item.members.includes(n)}
                  onChange={(e) => setItem(i, "members", e.target.checked ? [...item.members, n] : item.members.filter((m) => m !== n))} /> {n}
              </label>
            ))}
            {form.items.length > 1 && (
              <p><button type="button" onClick={() => set("items", form.items.filter((_, k) => k !== i))}>Buang menu</button></p>
            )}
          </fieldset>
        ))}
        <p><button type="button" onClick={() => set("items", [...form.items, emptyItem])}>Tambah menu</button></p>
        {field("Pajak dan layanan (Rp)", form.tax, (v) => set("tax", v), "angka")}
        {field("Diskon (Rp)", form.discount, (v) => set("discount", v), "angka")}
        <button>Simpan tagihan</button> {editId && <button type="button" onClick={reset}>Batal</button>}
      </form>
    </>
  );
}
