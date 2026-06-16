"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type NavItem = {
  href: string;
  label: string;
  icon: string;
};

const items: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: "🏠" },
  { href: "/colecoes", label: "Coleções", icon: "📚" },
  { href: "/modo-booster", label: "Booster", icon: "📦" },
  { href: "/minha-colecao", label: "Minha Coleção", icon: "✨" },
  { href: "/wishlist", label: "Wishlist", icon: "❤️" },
  { href: "/settings", label: "Settings", icon: "⚙️" },
];

export function AppNav({ user }: { user: { email: string; name: string | null } | null }) {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop — sidebar à esquerda */}
      <nav className="hidden border-r border-neutral-200 bg-white p-4 md:flex md:w-60 md:flex-col md:gap-1 dark:border-neutral-800 dark:bg-neutral-950">
        <Link href="/" className="mb-6 px-2 text-xl font-bold tracking-tight">
          poke-tcg
        </Link>
        {items.map((item) => {
          const active = pathname?.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={[
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                active
                  ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                  : "hover:bg-neutral-100 dark:hover:bg-neutral-900",
              ].join(" ")}
            >
              <span className="text-base">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
        <div className="mt-auto pt-4">
          {user ? (
            <UserMenu email={user.email} name={user.name} />
          ) : (
            <Link
              href="/sign-in"
              className="block rounded-lg bg-neutral-900 px-3 py-2 text-center text-sm font-medium text-white dark:bg-white dark:text-neutral-900"
            >
              Entrar
            </Link>
          )}
        </div>
      </nav>

      {/* Mobile — bottom tabs */}
      <nav className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t border-neutral-200 bg-white/90 px-2 py-2 backdrop-blur md:hidden dark:border-neutral-800 dark:bg-neutral-950/90">
        {items.map((item) => {
          const active = pathname?.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={[
                "flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1 text-xs transition-colors",
                active
                  ? "text-neutral-900 dark:text-white"
                  : "text-neutral-500",
              ].join(" ")}
            >
              <span className="text-lg">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}

function UserMenu({ email, name }: { email: string; name: string | null }) {
  return (
    <div className="rounded-lg border border-neutral-200 p-3 text-xs dark:border-neutral-800">
      <p className="truncate font-medium">{name ?? email}</p>
      {name && <p className="truncate text-neutral-500">{email}</p>}
      <form action="/api/auth/signout" method="post" className="mt-2">
        <button
          type="submit"
          className="w-full rounded-md border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-900"
        >
          Sair
        </button>
      </form>
    </div>
  );
}
