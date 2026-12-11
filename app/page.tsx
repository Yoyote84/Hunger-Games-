"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const isMobileOS = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const mobileDevice = isMobileOS || window.matchMedia("(pointer: coarse) and (max-width: 900px)").matches;
    router.replace(mobileDevice ? "/mobile" : "/pc");
  }, [router]);

  return (
    <main
      aria-live="polite"
      aria-label="Ouverture de L’Expiation"
      style={{
        display: "grid",
        minHeight: "100dvh",
        placeItems: "center",
        padding: 24,
        color: "#e8dfc8",
        background: "#080b08",
        fontFamily: '"Courier New", monospace',
        textAlign: "center"
      }}
    >
      <p>OUVERTURE DU TERMINAL PANEM…</p>
    </main>
  );
}
