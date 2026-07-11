import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import TradingNav from "./TradingNav";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "WFO Dashboard",
  description:
    "Walk-Forward Optimization Dashboard — Out-of-sample backtesting results from an algorithmic trading research system.",
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} antialiased`}><TradingNav current="wfo" />{children}</body>
    </html>
  );
}
