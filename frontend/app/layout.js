import { cookies } from "next/headers";
import Logout from "./components/Logout";
import "./globals.css";
export const metadata = { title: "Split Bill", description: "Aplikasi split bill" };

export default async function RootLayout({ children }) {
  const loggedIn = Boolean((await cookies()).get("token")?.value);
  return (
    <html lang="id">
      <body style={{ fontFamily: "sans-serif", maxWidth: 600, margin: "30px auto", padding: "0 16px" }}>
        <nav>
          <a href="/dashboard">Dashboard</a> | <a href="/bills">Tagihan</a> | <a href="/csr">CSR</a> | <a href="/ssr">SSR</a> | <a href="/monitor">Monitoring</a>
          {loggedIn ? <Logout /> : <a href="/login">Masuk</a>}
        </nav>
        <main>{children}</main>
      </body>
    </html>
  );
}

