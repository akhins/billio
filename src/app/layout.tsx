import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { auth, signOut } from "@/lib/auth";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Fatura",
  description: "Fiş/fatura yükle, analiz et, düzenle.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();

  return (
    <html lang="tr">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <div className="appShell">
          <header className="topNav">
            <div className="topNavInner">
              <Link className="brand" href="/">
                <span>🧾 Fatura.ai</span>
              </Link>
              <nav className="navLinks">
                {session?.user ? (
                  <>
                    <Link className="btn" href="/dashboard">Dashboard</Link>
                    <Link className="btn" href="/invoices">Faturalar</Link>
                    <form
                      action={async () => {
                        'use server';
                        await signOut({ redirectTo: '/' });
                      }}
                    >
                      <button className="btn btnDanger" type="submit">Çıkış</button>
                    </form>
                  </>
                ) : (
                  <>
                    <Link className="btn" href="/login">Giriş</Link>
                    <Link className="btn btnPrimary" href="/register">Hemen Başla</Link>
                  </>
                )}
              </nav>
            </div>
          </header>
          <main className="container animate">{children}</main>
        </div>
      </body>
    </html>
  );
}
