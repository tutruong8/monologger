import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import AuthControls from "./games/AuthControls";
import HeaderNav from "./HeaderNav";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "monologger",
  description: "Your single and only collection of video game memories, thoughts, and experiences.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <header className="site-header">
          <Link className="brand" href="/">monologger</Link>
          <HeaderNav />
          <AuthControls />
        </header>
        <div className="site-content">{children}</div>
        <footer className="site-footer">
          <p>
            Game data and covers provided by{" "}
            <a href="https://www.igdb.com/" target="_blank" rel="noopener noreferrer">IGDB</a>.
          </p>
        </footer>
      </body>
    </html>
  );
}
