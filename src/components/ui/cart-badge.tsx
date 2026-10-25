"use client";

import { useEffect, useState } from "react";
import { Cart } from "@/components/icon";

const KEY = "slix-cart-count";

export function CartBadge() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const read = () => setCount(Number(localStorage.getItem(KEY) ?? "0"));
    read();
    window.addEventListener("slix:cart", read);
    return () => window.removeEventListener("slix:cart", read);
  }, []);

  return (
    <a
      href="/cart"
      aria-label={`Cart${count ? `, ${count} item${count > 1 ? "s" : ""}` : ", empty"}`}
      className="relative inline-flex h-11 items-center gap-2 rounded-full bg-ink pl-3.5 pr-2.5 text-[13px] font-medium text-canvas transition-all hover:bg-ink/90 active:scale-[0.98] sm:pl-4 sm:pr-3 sm:text-[14px]"
    >
      <Cart className="size-4" aria-hidden />
      <span className="hidden sm:inline">Cart</span>
      <span
        aria-live="polite"
        className="grid h-5 min-w-5 place-items-center rounded-full bg-canvas px-1.5 font-mono text-[11px] font-bold text-ink"
      >
        {count > 99 ? "99+" : count}
      </span>
    </a>
  );
}
