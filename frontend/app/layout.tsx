import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Akçakent Haber | Gençliğin Sesi",
  description: "Öğrenciler için modern haber ve kampüs portalı"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
