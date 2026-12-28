"use client";
import { usePathname } from "next/navigation";
import Logout from "./Logout";

const MENU = [
  ["/dashboard", "Dashboard", "M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6"],
  ["/bills", "Tagihan", "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"],
  ["/monitor", "Monitoring", "M4 4h16v12H9l-5 4zM8 9h8M8 12h5"],
  ["/csr", "CSR", "M3 4h18v12H3zM8 21h8M12 16v5"],
  ["/ssr", "SSR", "M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01"],
];

export default function Shell({ loggedIn, children }) {
  const path = usePathname();
  if (path === "/login") return <main className="masuk">{children}</main>;

  return (
    <>
      <header className="atas">
        <a href="/dashboard" className="logo">Split<b>Bill</b></a>
        {loggedIn ? <Logout /> : <a href="/login" className="keluar">Masuk</a>}
      </header>
      <nav className="menu" aria-label="Menu utama">
        {MENU.map(([href, label, icon]) => (
          <a key={href} href={href} aria-current={path === href ? "page" : undefined}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icon} /></svg>
            {label}
          </a>
        ))}
      </nav>
      <main className="isi">{children}</main>
    </>
  );
}
