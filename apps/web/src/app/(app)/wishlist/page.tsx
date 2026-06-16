import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Card, Chip } from "~/components/ui";
import { auth } from "~/server/auth";
import { api } from "~/trpc/server";

export const metadata = { title: "Wishlist" };

const LANGUAGE_LABELS: Record<string, string> = {
  EN: "🇺🇸 EN", PT: "🇧🇷 PT", JA: "🇯🇵 JA", ES: "🇪🇸 ES", FR: "🇫🇷 FR",
  DE: "🇩🇪 DE", IT: "🇮🇹 IT", KO: "🇰🇷 KO", ZH: "🇨🇳 ZH",
};

const PRIORITY_CHIP: Record<string, string> = {
  high: "bg-red-soft text-red-deep",
  med: "bg-gold-soft text-gold",
  low: "bg-surface-2 text-ink-soft",
};

const PRIORITY_LABEL: Record<string, string> = {
  high: "Alta",
  med: "Média",
  low: "Baixa",
};

function formatPriceLocal(value: number, currency: string) {
  const formatter = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency,
  });
  return formatter.format(value);
}

export default async function WishlistPage() {
  const session = await auth();
  if (!session?.user) redirect("/sign-in");

  const trpc = await api();
  const items = await trpc.wishlist.list();

  const totalTarget = items.reduce(
    (acc, i) => acc + Number(i.maxPrice ?? 0),
    0,
  );

  return (
    <div className="flex animate-[screenIn_.28s_ease] flex-col gap-5">
      {/* stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="flex flex-col gap-1 p-[16px_18px]">
          <span className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-soft">
            Cartas desejadas
          </span>
          <span className="font-display text-[26px] font-bold">
            {items.length}
          </span>
        </Card>
        <div className="flex flex-col gap-1 rounded-card border border-[color-mix(in_srgb,var(--green)_35%,transparent)] bg-green-soft p-[16px_18px]">
          <span className="text-xs font-bold uppercase tracking-[0.08em] text-green">
            Alta prioridade
          </span>
          <span className="font-display text-[26px] font-bold text-green">
            {items.filter((i) => i.priority === "high").length}
          </span>
        </div>
        <Card className="flex flex-col gap-1 p-[16px_18px]">
          <span className="text-xs font-semibold uppercase tracking-[0.08em] text-ink-soft">
            Valor-alvo total
          </span>
          <span className="font-display text-[26px] font-bold">
            {totalTarget > 0
              ? formatPriceLocal(totalTarget, "BRL")
              : "—"}
          </span>
        </Card>
      </div>

      {/* filtros */}
      <div className="flex flex-wrap items-center gap-[10px]">
        <Chip active>Todas</Chip>
        <Chip>Alta prioridade</Chip>
        <Chip>Aceita qualquer variante</Chip>
        <span className="ml-auto inline-flex h-[34px] cursor-pointer items-center gap-[7px] rounded-[10px] border border-line-strong bg-surface px-[14px] text-[13px] font-semibold text-ink-soft">
          Ordenar: Prioridade ▾
        </span>
      </div>

      {/* tabela */}
      {items.length === 0 ? (
        <EmptyState />
      ) : (
        <Card className="overflow-hidden">
          <div className="hidden items-center gap-[14px] border-b border-line bg-surface-2 px-5 py-[13px] font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-faint md:flex">
            <span className="flex-1">Carta</span>
            <span className="w-[110px] text-center">Prioridade</span>
            <span className="w-[140px] text-right">Preço-alvo</span>
            <span className="w-[120px] text-right">Variante</span>
          </div>
          {items.map((item, i) => {
            const c = item.cardVariant.card;
            return (
              <Link
                key={item.id}
                href={`/cards/${c.set.code}/${c.number}`}
                className={`flex items-center gap-[14px] px-5 py-[14px] transition-colors hover:bg-surface-2 ${
                  i < items.length - 1 ? "border-b border-line" : ""
                }`}
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="h-[53px] w-[38px] flex-shrink-0 overflow-hidden rounded-[7px] border border-line bg-surface-2">
                    {c.imageSmall ? (
                      <Image
                        src={c.imageSmall}
                        alt={c.name}
                        width={38}
                        height={53}
                        className="h-full w-full object-cover"
                        unoptimized
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-nowrap items-center gap-2">
                      <span className="truncate font-display text-[15.5px] font-bold tracking-[-0.01em]">
                        {c.name}
                      </span>
                      {item.acceptsAnyVariant && (
                        <span className="inline-flex h-5 shrink-0 items-center gap-1 whitespace-nowrap rounded-md bg-gold-soft px-2 text-[10.5px] font-extrabold tracking-[0.02em] text-gold">
                          🌐 qualquer
                        </span>
                      )}
                    </div>
                    <div className="mt-[3px] truncate text-[12.5px] text-ink-faint">
                      {c.set.name} • #{c.number} •{" "}
                      {LANGUAGE_LABELS[c.set.language] ?? c.set.language}
                    </div>
                  </div>
                </div>
                <div className="flex w-[110px] justify-center">
                  <span
                    className={`inline-flex h-6 items-center rounded-[7px] px-[10px] text-[11.5px] font-bold ${
                      PRIORITY_CHIP[item.priority] ?? "bg-surface-2"
                    }`}
                  >
                    {PRIORITY_LABEL[item.priority]}
                  </span>
                </div>
                <span className="w-[140px] text-right font-mono text-sm text-ink-soft">
                  {item.maxPrice
                    ? formatPriceLocal(
                        Number(item.maxPrice),
                        item.maxPriceCurrency ?? "USD",
                      )
                    : "—"}
                </span>
                <span className="w-[120px] text-right font-mono text-[12px] text-ink-soft">
                  {item.cardVariant.treatment}
                </span>
              </Link>
            );
          })}
        </Card>
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <Card className="rounded-panel border-dashed p-12 text-center">
      <p className="font-display text-4xl">❤️</p>
      <h2 className="mt-4 font-display text-lg font-bold">Wishlist vazia</h2>
      <p className="mt-2 text-sm text-ink-faint">
        Abra qualquer carta e use <strong>+ Wishlist</strong>.
      </p>
      <Link
        href="/colecoes"
        className="mt-6 inline-flex items-center rounded-[11px] bg-red px-4 py-2.5 text-sm font-bold text-white hover:bg-red-deep"
      >
        Procurar cartas
      </Link>
    </Card>
  );
}
