import type { Metadata } from "next";

export const metadata: Metadata = {
  manifest: "/manifest-pc.webmanifest",
  applicationName: "L’Expiation PC",
  appleWebApp: {
    capable: true,
    title: "L’Expiation PC",
    statusBarStyle: "black-translucent"
  }
};

export default function PCLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
