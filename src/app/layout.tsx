import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Party Box", description: "One link. Twenty friends. One very loud midnight." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
