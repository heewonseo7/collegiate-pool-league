import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Collegiate Pool League",
  description: "Collegiate billiards competitions between universities.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
