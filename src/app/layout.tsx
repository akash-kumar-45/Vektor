import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Vektor — AI Career Operating System",
  description:
    "Discover career paths, analyze skill gaps, and follow an adaptive AI-powered roadmap.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark scroll-smooth text-[14px]">
      <body
        className={`${inter.className} min-h-screen bg-[#07112b] text-[#e8f1ff] antialiased selection:bg-[#6b8eff]/30`}
      >
        {children}
      </body>
    </html>
  );
}