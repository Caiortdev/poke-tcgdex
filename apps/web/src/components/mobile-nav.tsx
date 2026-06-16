"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/dashboard", label: "Home", icon: "🏠" },
  { href: "/colecoes", label: "Coleções", icon: "📚" },
  { href: "/pokedex", label: "Pokédex", icon: "🔴" },
  { href: "/minha-colecao", label: "Eu", icon: "✨" },
  { href: "/wishlist", label: "Wish", icon: "❤️" },
];

export function MobileNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t border-line bg-[color-mix(in_srgb,var(--surface)_85%,transparent)] px-2 py-2 backdrop-blur md:hidden">
      {ITEMS.map((item) => {
        const active = pathname?.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1 text-[10px] font-semibold transition-colors ${
              active ? "text-red" : "text-ink-faint hover:text-ink"
            }`}
          >
            <span className="text-lg">{item.icon}</span>
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
