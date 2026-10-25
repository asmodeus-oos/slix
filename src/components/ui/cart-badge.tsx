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
      className="relative inline-flex size-11 cursor-pointer items-center justify-center rounded-pill border border-line bg-card text-ink-soft transition-colors duration-150 hover:text-ink hover:shadow-tile"
    >
      <Cart className="size-[18px]" aria-hidden />
      <span aria-live="polite" className="sr-only">
        Cart items: {count}
      </span>
      {count > 0 && (
        <span
          aria-hidden
          className="tnum absolute -end-0.5 -top-0.5 size-5 rounded-pill bg-accent text-[10px] font-bold leading-5 text-accent-foreground"
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
    </a>
  );
}
