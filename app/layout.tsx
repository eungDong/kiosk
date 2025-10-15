import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "elder Ease - AI Voice Order",
  description: "Touch & Voice enabled smart kiosk with AI assistance",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
