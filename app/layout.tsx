import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Soul in Motion — Live Content Feed",
  description: "One Word file in. Nine platforms out. The live feed of a fully automated content engine. Built by Dev Rajput.",
  openGraph: {
    title: "Soul in Motion — Live Content Feed",
    description: "Zero-touch content automation. Live data, updated after every entry.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
