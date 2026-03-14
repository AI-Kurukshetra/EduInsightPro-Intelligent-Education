import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Classly",
  description:
    "AI-augmented education analytics and assessment platform for schools and districts.",
  icons: {
    icon: "/classly-logo.svg",
    shortcut: "/classly-logo.svg",
    apple: "/classly-logo.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
