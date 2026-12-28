"use client";
import { useState } from "react";
import { api, setToken } from "../lib/api";
import Tandai from "../components/Tandai";
import { IlustrasiTeman } from "../components/Hiasan";
import Cerita from "../components/Cerita";

export default function LoginPage() {
  const [register, setRegister] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [lihat, setLihat] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const data = await api(`/api/auth/${register ? "register" : "login"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      setToken(data.token);
      location.href = "/dashboard";
    } catch (e) {
      setMessage(e.message);
      setBusy(false);
    }
  };
  const pilih = (daftar) => { setRegister(daftar); setMessage(""); };

  return (
    <>
      <div className="masuk-layar">
        <div className="masuk-cerita">
          <span className="logo gelap">Split<b>Bill</b></span>
          <IlustrasiTeman className="masuk-gambar" />
          <p className="slogan">Makan bareng, hitungnya <Tandai>gampang.</Tandai></p>
        </div>
        <div className="masuk-form">
          <form onSubmit={submit}>
            <div className="tab">
              <button type="button" aria-pressed={!register} onClick={() => pilih(false)}>Masuk</button>
              <button type="button" aria-pressed={register} onClick={() => pilih(true)}>Daftar</button>
            </div>
            <h1>{register ? "Buat akun" : "Halo lagi!"}</h1>
            <label>
              Username
              <input required pattern="[A-Za-z0-9_]{3,30}" placeholder="3-30 huruf, angka, atau _" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} />
            </label>
            <label>
              Password
              <input required type={lihat ? "text" : "password"} minLength={8} maxLength={72} placeholder="Minimal 8 karakter" autoComplete={register ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} />
            </label>
            <label className="centang">
              <input type="checkbox" checked={lihat} onChange={(e) => setLihat(e.target.checked)} /> Tampilkan password
            </label>
            <p role="alert" className="galat">{message}</p>
            <button className="tombol mangga lebar" disabled={busy}>{busy ? "Memproses..." : register ? "Daftar" : "Masuk"}</button>
          </form>
          <a href="#cerita" className="gulir">Lihat cara kerjanya ↓</a>
        </div>
      </div>
      <Cerita />
    </>
  );
}
