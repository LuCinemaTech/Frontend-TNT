import type { Metadata } from "next";
import "./globals.css";
import { GameProvider } from "@/context/GameContext";
import MainLayout from "@/components/layout/MainLayout";

export const metadata: Metadata = {
  title: "Tables & Tops",
  description: "Campaign management and digital tabletop for RPGs",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <GameProvider>
          <MainLayout>
            {children}
          </MainLayout>
        </GameProvider>
      </body>
    </html>
  );
}
