import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CardActions } from "~/components/card-actions";
import { Card } from "~/components/ui";
import { auth } from "~/server/auth";
import { api } from "~/trpc/server";

type Props = { params: Promise<{ setCode: string; number: string }> };

const LANGUAGE_LABELS: Record<string, string> = {
  EN: "🇺🇸 EN", PT: "🇧🇷 PT", JA: "🇯🇵 JA", ES: "🇪🇸 ES", FR: "🇫🇷 FR",
  DE: "🇩🇪 DE", IT: "🇮🇹 IT", KO: "🇰🇷 KO", ZH: "🇨🇳 ZH",
};

export async function generateMetadata({ params }: Props) {
  const { setCode, number } = await params;
  const trpc = await api();
  const result = await trpc.card.bySetAndNumber({ setCode, number });
  if (!result) return { title: "Carta não encontrada" };
  return {
    title: `${result.card.name} • ${result.card.set.name} #${result.card.number}`,
  };
}

export default async function CardDetailPage({ params }: Props) {
  const { setCode, number } = await params;
  const trpc = await api();
  const result = await trpc.card.bySetAndNumber({ setCode, number });

  if (!result) notFound();

  const { card, otherVersions } = result;
  const session = await auth();
  const isAuthed = !!session?.user;

  return (
    <div className="flex animate-[screenIn_.28s_ease] flex-col gap-6">
      <div className="flex items-center justify-between">
        <Link
          href={`/colecoes/${card.set.code}`}
          className="inline-flex w-fit items-center gap-2 text-sm text-ink-faint hover:text-ink"
        >
          ← Voltar para {card.set.name}
        </Link>
        <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-faint">
          {card.set.code} • #{card.number}
        </span>
      </div>

      <div className="grid gap-8 md:grid-cols-[minmax(0,360px)_1fr]">
        {/* Imagem com borda foil dourada se for raridade alta */}
        <div
          className={
            card.rarity?.toLowerCase().includes("rare") ||
            card.rarity?.toLowerCase().includes("illustration") ||
            card.rarity?.toLowerCase().includes("hyper")
              ? "overflow-hidden rounded-panel p-[2.5px] shadow-[0_12px_30px_color-mix(in_srgb,var(--gold)_18%,transparent)]"
              : ""
          }
          style={
            card.rarity?.toLowerCase().includes("rare") ||
            card.rarity?.toLowerCase().includes("illustration") ||
            card.rarity?.toLowerCase().includes("hyper")
              ? {
                  background:
                    "linear-gradient(130deg,#B98C36,#E7C66E,#B98C36,#E7C66E)",
                }
              : undefined
          }
        >
          <div className="mx-auto w-full max-w-sm overflow-hidden rounded-panel border border-line bg-surface-2">
            <div className="aspect-[5/7]">
              {card.imageLarge ? (
                <Image
                  src={card.imageLarge}
                  alt={card.name}
                  width={490}
                  height={686}
                  className="h-full w-full object-cover"
                  unoptimized
                  priority
                />
              ) : (
                <div className="flex h-full items-center justify-center text-ink-faint">
                  Sem imagem
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Info + ações */}
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-[-0.025em] md:text-4xl">
              {card.name}
            </h1>
            <p className="mt-1 text-sm text-ink-faint">
              {card.set.name} • {LANGUAGE_LABELS[card.set.language] ?? card.set.language}
            </p>
          </div>

          <Card className="rounded-panel p-5">
            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <Field label="Tipo">{card.supertype}</Field>
              <Field label="Raridade">{card.rarity ?? "—"}</Field>
              {card.hp != null && <Field label="HP">{card.hp}</Field>}
              {card.artist && <Field label="Ilustrador">{card.artist}</Field>}
              {card.types.length > 0 && (
                <Field label="Energia">{card.types.join(", ")}</Field>
              )}
            </dl>
          </Card>

          <Card className="rounded-panel p-5">
            <CardActions variants={card.variants} isAuthed={isAuthed} />
          </Card>
        </div>
      </div>

      {otherVersions.length > 0 && (
        <section className="mt-2">
          <h2 className="mb-4 font-display text-xl font-bold tracking-[-0.025em]">
            Em outros idiomas
          </h2>
          <ul className="grid grid-cols-3 gap-3 md:grid-cols-5 lg:grid-cols-6">
            {otherVersions.map((v) => (
              <li key={v.id}>
                <Link
                  href={`/cards/${v.set.code}/${v.number}`}
                  className="group block overflow-hidden rounded-card border border-line bg-surface transition-all hover:-translate-y-[2px] hover:border-line-strong hover:shadow-[0_8px_20px_var(--shadow)]"
                >
                  <div className="aspect-[5/7] bg-surface-2">
                    {v.imageSmall ? (
                      <Image
                        src={v.imageSmall}
                        alt={v.name}
                        width={245}
                        height={343}
                        className="h-full w-full object-cover"
                        unoptimized
                      />
                    ) : null}
                  </div>
                  <div className="p-2 text-xs">
                    <p className="truncate font-semibold">{v.name}</p>
                    <p className="font-mono text-[10px] text-ink-faint">
                      {LANGUAGE_LABELS[v.set.language] ?? v.set.language} •{" "}
                      {v.set.code}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <dt className="text-[10px] uppercase tracking-[0.08em] text-ink-faint">
        {label}
      </dt>
      <dd className="font-mono text-sm font-semibold">{children}</dd>
    </>
  );
}

