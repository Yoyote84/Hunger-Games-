import type { Metadata } from "next";

export const metadata: Metadata = {
  manifest: "/manifest-mobile.webmanifest",
  applicationName: "L’Expiation Mobile",
  appleWebApp: {
    capable: true,
    title: "L’Expiation",
    statusBarStyle: "black-translucent"
  }
};

export default function MobileLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
