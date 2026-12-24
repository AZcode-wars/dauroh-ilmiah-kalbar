"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

const REQUIRED_CLICKS = 5;
const RESET_DELAY_MS = 2000;

// Pemicu tersembunyi di footer: klik logo 5 kali untuk membuka dashboard admin
export function FooterAdminTrigger() {
  const router = useRouter();
  const clickCountRef = useRef(0);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  function handleClick() {
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
    }

    const nextCount = clickCountRef.current + 1;

    if (nextCount >= REQUIRED_CLICKS) {
      clickCountRef.current = 0;
      resetTimerRef.current = null;
      router.push("/admin/dashboard");
      return;
    }

    clickCountRef.current = nextCount;
    resetTimerRef.current = setTimeout(() => {
      clickCountRef.current = 0;
      resetTimerRef.current = null;
    }, RESET_DELAY_MS);
  }

  return (
    <div
      onClick={handleClick}
      className="flex items-center gap-2.5 text-sm select-none touch-manipulation"
    >
      <Image
        src="/logo_dauroh.svg"
        alt="Logo Dauroh Manis Raya"
        width={18}
        height={18}
        priority
        className="shrink-0"
      />
      <span className="font-serif font-medium text-white">Dauroh Kalbar</span>
    </div>
  );
}
