import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import { SignOut } from "@/components/Account";
import { me } from "@/lib/auth";
import "./globals.css";

const display = localFont({ src: "./fonts/Gabarito.woff2", weight: "400 900", variable: "--display" });
const body = localFont({ src: "./fonts/Atkinson.woff2", weight: "200 800", variable: "--body" });

export const metadata: Metadata = {
  metadataBase: new URL("https://tpromptopia.vercel.app"),
  title: { default: "Tpromptopia, prompts with gaps for your own words", template: "%s | Tpromptopia" },
  description: "Prompts for AI that other people have worked out. Fill in the gaps, copy the result and use it anywhere.",
};
export const viewport: Viewport = { themeColor: "#ffd62e" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await me();
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <header className="header">
          <Link className="brand" href="/" aria-label="Tpromptopia, home">T<span>prompt</span>opia</Link>
          <nav aria-label="Main">
            <Link href="/#all">All prompts</Link>
            <Link href="/write">Write one</Link>
            {user ? <><Link href="/me">Yours</Link><SignOut /></> : <Link href="/me">Sign in</Link>}
          </nav>
        </header>
        <main id="main">{children}</main>
      </body>
    </html>
  );
}
