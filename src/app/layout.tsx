import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bungkusin",
  description: "Nikmati ChatGPT, Canva, Netflix, Viu, dan Vidio dalam satu langganan praktis.",
  icons: {
    icon: "/logo-bungkusin.png",
    apple: "/logo-bungkusin.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <head>
        <link href="https://fonts.cdnfonts.com/css/product-sans" rel="stylesheet" />
      </head>
      <body
        className="antialiased bg-[var(--background)] text-[var(--foreground)] font-sans"
        style={{ fontFamily: "'Product Sans', -apple-system, BlinkMacSystemFont, sans-serif" }}
      >
        {children}
      </body>
    </html>
  );
}
