import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Providers } from "./providers";

const iranYekan = localFont({
  src: "./fonts/IRANYekanXVF.woff2",
  variable: "--font-iranyekan",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
  // چون Variable Font است، weight را نمی‌دهیم (همه را پوشش می‌دهد)
});

export const metadata: Metadata = {
  title: "سامانه مدیریتی هورنو",
  description: "مدیریت پروژه",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fa" dir="rtl" className={iranYekan.variable}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}