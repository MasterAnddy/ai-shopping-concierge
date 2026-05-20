import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { ShoppingBag } from "lucide-react";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI 買い物コンシェルジュ",
  description: "Japanese marketplace effective-price comparison agent"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ja">
      <body>
        <div className="app-shell">
          <header className="topbar">
            <Link href="/" className="brand" aria-label="AI 買い物コンシェルジュ">
              <span className="brand-mark">
                <ShoppingBag size={18} aria-hidden="true" />
              </span>
              <span>AI 買い物コンシェルジュ</span>
            </Link>
            <nav className="nav" aria-label="Main navigation">
              <Link href="/">Search</Link>
              <Link href="/demo/story">Demo Story</Link>
            </nav>
          </header>
          {children}
        </div>
      </body>
    </html>
  );
}
