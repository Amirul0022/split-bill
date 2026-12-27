"use client";
import { setToken } from "../lib/api";

export default function Logout() {
  return <button onClick={() => { setToken(""); location.href = "/login"; }}>Keluar</button>;
}
