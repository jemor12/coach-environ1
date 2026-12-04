import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Coach Environ — Apprendre, progresser, réussir",
  description: "Votre espace de formation et de communauté avec vos coachs.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="fr"><body>{children}</body></html>;
}
