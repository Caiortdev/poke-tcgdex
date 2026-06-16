"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Pokeball } from "./ui";

type NavItem = {
  href: string;
  label: string;
};

const COLLECTION_NAV: NavItem[] = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/colecoes", label: "Coleções" },
  { href: "/pokedex", label: "Pokédex" },
  { href: "/minha-colecao", label: "Minha Coleção" },
  { href: "/wishlist", label: "Wishlist" },
];

const MARKET_NAV: NavItem[] = [
  { href: "#", label: "Cotações" },
  { href: "#", label: "Vendas" },
];

export function Sidebar({
  user,
}: {
  user: { email: string; name: string | null; copies: number } | null;
}) {
  const pathname = usePathname();
  return (
    <aside className="sticky top-0 z-30 hidden h-screen w-[252px] shrink-0 flex-col border-r border-line bg-surface p-[18px_14px] md:flex">
      <Link
        href="/dashboard"
        className="flex items-center gap-3 px-[10px] pb-5 pt-2"
      >
        <Pokeball size={30} className="shadow-[0_2px_6px_var(--shadow)]" />
        <span className="font-display text-lg font-bold tracking-[-0.03em]">
          poké<span className="text-red">·</span>tcg
        </span>
      </Link>

      <span className="px-[10px] pb-2 font-mono text-[9px] uppercase tracking-[0.18em] text-ink-faint">
        Coleção
      </span>
      <nav className="flex flex-col gap-[3px]">
        {COLLECTION_NAV.map((item) => {
          const active = pathname?.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-[11px] rounded-[10px] px-3 py-[10px] text-left text-sm transition-colors ${
                active
                  ? "bg-red-soft font-bold text-red-deep"
                  : "font-semibold text-ink-soft hover:bg-surface-2 hover:text-ink"
              }`}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{
                  background: active ? "var(--red)" : "var(--ink-faint)",
                }}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <span className="px-[10px] pb-2 pt-[18px] font-mono text-[9px] uppercase tracking-[0.18em] text-ink-faint">
        Mercado
      </span>
      <nav className="flex flex-col gap-[3px]">
        {MARKET_NAV.map((item) => (
          <span
            key={item.label}
            className="flex items-center gap-[11px] rounded-[10px] px-3 py-[10px] text-left text-sm font-semibold text-ink-faint"
            title="Em breve"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-ink-faint" />
            {item.label}
            <span className="ml-auto rounded-full bg-surface-2 px-1.5 py-0.5 font-mono text-[9px] text-ink-soft">
              soon
            </span>
          </span>
        ))}
      </nav>

      <Link
        href="/settings"
        className="mt-auto flex items-center gap-[10px] rounded-[12px] border border-line bg-surface-2 p-[10px] transition-colors hover:border-line-strong"
      >
        <div className="flex h-[34px] w-[34px] items-center justify-center rounded-[9px] bg-gradient-to-br from-red to-red-deep font-display text-[15px] font-bold text-white">
          {user?.name?.[0]?.toUpperCase() ?? user?.email?.[0]?.toUpperCase() ?? "T"}
        </div>
        <div className="min-w-0 leading-tight">
          <div className="truncate text-[13.5px] font-bold">
            {user?.name ?? user?.email?.split("@")[0] ?? "Treinador"}
          </div>
          <div className="font-mono text-[10.5px] text-ink-faint">
            {user?.copies ?? 0} cartas
          </div>
        </div>
      </Link>
    </aside>
  );
}
