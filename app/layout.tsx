import type { Metadata, Viewport } from "next";
import "./globals.css";
import PwaRegister from "./pwa-register";

export const metadata: Metadata = {
  title: "Coach Environ — Apprendre, progresser, réussir",
  description: "La plateforme qui réunit les coachs et les apprenants dans des espaces de formation organisés.",
  applicationName: "Coach Environ",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/favicon.svg", shortcut: "/favicon.svg", apple: "/favicon.svg" },
  appleWebApp: { capable: true, title: "Coach Environ", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#101f3b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body><PwaRegister />{children}</body></html>;
}