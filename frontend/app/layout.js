import { cookies } from "next/headers";
import Shell from "./components/Shell";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
export const metadata = { title: "Split Bill", description: "Aplikasi split bill" };

export default async function RootLayout({ children }) {
  const loggedIn = Boolean((await cookies()).get("token")?.value);
  return (
    <html lang="id">
      <body>
        <Shell loggedIn={loggedIn}>{children}</Shell>
      </body>
    </html>
  );
}
