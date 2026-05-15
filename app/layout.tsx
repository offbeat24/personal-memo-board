import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@daypicker/react/style.css";
import "react-clock/dist/Clock.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Personal Memo Board",
  description: "A tactile personal homepage for notes, links, weather, and markdown cards.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

type RootLayoutProps = Readonly<{
  children: ReactNode;
}>;

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
