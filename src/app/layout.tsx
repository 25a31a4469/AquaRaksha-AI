import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AquaProvider } from "@/context/AquaContext";

export const metadata: Metadata = {
  title: "AquaRaksha AI – Your Farm's Smart Guardian | ఆక్వారక్ష AI",
  description:
    "Telugu-first AI-powered fish & shrimp farm water quality monitoring and early warning system for Andhra Pradesh farmers.",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#0F3D6E",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="te" className="h-full antialiased">
      <body className="min-h-full bg-[#f4f9ff] text-slate-900">
        <AquaProvider>{children}</AquaProvider>
      </body>
    </html>
  );
}
