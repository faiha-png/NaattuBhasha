import type { Metadata } from "next";
import { Boogaloo, Capriola, Sometype_Mono } from "next/font/google";
import { AppProvider } from "@/context/AppContext";
import { DevMockControls } from "@/components/MockControls";
import "./globals.css";

const boogaloo = Boogaloo({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-boogaloo",
});

const capriola = Capriola({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-capriola",
});

const sometypeMono = Sometype_Mono({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-sometype-mono",
});

export const metadata: Metadata = {
  title: "NaattuBhasha (നാട്ടുഭാഷ)",
  description:
    "Your daily rehearsal for real street Malayalam. Quick local encounters, no flashcards, no pressure.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${boogaloo.variable} ${capriola.variable} ${sometypeMono.variable}`}
    >
      <body className="bg-paper text-ink font-body min-h-dvh">
        <AppProvider>
          {children}
          {process.env.NODE_ENV === "development" && <DevMockControls />}
        </AppProvider>
      </body>
    </html>
  );
}
