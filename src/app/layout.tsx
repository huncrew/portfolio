import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "grantedison | AI agents and automation, UK delivery",
  description:
    "grantedison designs, builds and checks AI agents and voice AI for UK "
    + "organisations.",
  metadataBase: new URL("https://grantedison.com"),
  openGraph: {
    title: "grantedison | AI agents and automation, UK delivery",
    description:
      "AI agents that do the work, with evidence they are safe to run. "
      + "Try a working agent on the site.",
    url: "https://grantedison.com",
    siteName: "grantedison",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-GB">
      <body className={`${geist.className} antialiased`}>{children}</body>
    </html>
  );
}
