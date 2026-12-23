import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "3D Print Shop",
  description: "Catálogo e reservas de produtos impressos em 3D",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt">
      <body>{children}</body>
    </html>
  );
}