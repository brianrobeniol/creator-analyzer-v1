import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Project Signal",
  description: "AI-powered creator intelligence for managers, agencies, producers, and media companies."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

