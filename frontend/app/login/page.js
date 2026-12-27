"use client";
import { useState } from "react";
import { api, setToken } from "../lib/api";
import Tandai from "../components/Tandai";

export default function LoginPage() {
  const [register, setRegister] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const box = { display: "block", width: "100%", padding: 8, margin: "4px 0 12px", boxSizing: "border-box" };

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

  return (
    <>
      <h1><Tandai>{register ? "Daftar akun" : "Masuk"}</Tandai></h1>
      <form onSubmit={submit}>
        <label>
          Username (3-30 karakter: huruf, angka, atau _)
          <input style={box} required pattern="[A-Za-z0-9_]{3,30}" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} />
        </label>
        <label>
          Password (minimal 8 karakter)
          <input style={box} required type="password" minLength={8} maxLength={72} autoComplete={register ? "new-password" : "current-password"} value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        <p role="alert">{message}</p>
        <button disabled={busy}>{busy ? "Memproses..." : register ? "Daftar" : "Masuk"}</button>{" "}
        <button type="button" onClick={() => { setRegister(!register); setMessage(""); }}>
          {register ? "Sudah punya akun" : "Buat akun baru"}
        </button>
      </form>
    </>
  );
}

