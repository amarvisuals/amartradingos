import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Amar Trading OS — Private Prop & Quant Terminal",
  description: "Private single-user trading management and analysis system for personal and prop-firm accounts.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-terminal-bg text-terminal-primary min-h-screen antialiased selection:bg-terminal-blue selection:text-white">
        {children}
      </body>
    </html>
  );
}

