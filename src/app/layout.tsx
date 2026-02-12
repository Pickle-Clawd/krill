import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Krill - JSON Diff Viewer",
  description: "A minimal, fast JSON diff tool with a deep-sea aesthetic. Compare JSON objects and see differences highlighted.",
  keywords: ["JSON", "diff", "compare", "viewer", "tool"],
  openGraph: {
    title: "Krill - JSON Diff Viewer",
    description: "A minimal, fast JSON diff tool with a deep-sea aesthetic",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased particles`}
      >
        {children}
      </body>
    </html>
  );
}
