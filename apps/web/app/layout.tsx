import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { QueryProvider } from "./providers/query-provider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

const jetBrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "TheCueRoom - Underground Techno/House Community",
  description: "Closed underground techno/house artist community based in Bangalore, India. Curated content, strict moderation, zero mainstream bullshit.",
  keywords: ["techno", "house", "underground", "bangalore", "electronic music", "dj", "artist community"],
  authors: [{ name: "TheCueRoom Team" }],
  openGraph: {
    title: "TheCueRoom - Underground Techno/House Community",
    description: "Closed underground techno/house artist community based in Bangalore, India",
    type: "website",
    siteName: "TheCueRoom",
  },
  robots: {
    index: false, // Closed community
    follow: false,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} ${jetBrainsMono.variable} font-sans`}>
        <QueryProvider>
          {children}
        </QueryProvider>
      </body>
    </html>
  );
}
