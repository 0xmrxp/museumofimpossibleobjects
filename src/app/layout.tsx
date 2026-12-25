// Root layout and metadata for the Museum of Impossible Objects.
import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Museum of Impossible Objects",
  description: "Bring an ordinary object. Leave with an impossible exhibit.",
};

// Wrap every route in the shared document structure.
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
