import type { Metadata } from "next";

export const metadata: Metadata = {
  manifest: "/manifest-pc.webmanifest",
  applicationName: "PANEM OS",
  appleWebApp: {
    capable: true,
    title: "PANEM OS",
    statusBarStyle: "black-translucent"
  }
};

export default function PCLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
