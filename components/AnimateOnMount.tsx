"use client";

import { useEffect, useState } from "react";

// Transisi masuk singkat saat mount tanpa menyembunyikan konten terlalu lama
export function AnimateOnMount({
  children,
  delay = 0,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setShow(true), Math.min(delay, 240));
    return () => clearTimeout(timer);
  }, [delay]);

  return (
    <div
      className={`transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-y-0 ${
        show ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
      } ${className}`}
    >
      {children}
    </div>
  );
}
