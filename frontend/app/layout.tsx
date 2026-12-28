import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Prisma",
  description:
    "Ein Ereignis, mehrere Quellen aus der Deutschschweiz, der Romandie und der italienischen Schweiz.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="de-CH">
      <body>{children}</body>
    </html>
  );
}
