"use client";
import { useEffect, useState } from "react";
import { getToken } from "../lib/api";

const SERVER = process.env.NEXT_PUBLIC_WS_URL || "https://hospitable-gratitude-production-41d9b4ce.up.railway.app";

export default function MonitorPage() {
  const [src, setSrc] = useState("");

  useEffect(() => {
    const token = getToken();
    if (!token) location.href = "/login";
    else setSrc(`${SERVER}/#token=${token}`);
  }, []);

  if (!src) return <div className="kartu kosong">Memuat...</div>;
  return <iframe src={src} title="Monitoring Split Bill" className="pantau" />;
}
