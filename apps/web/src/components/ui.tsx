import * as React from "react";

/** Pokébola — marca em CSS puro. Use como logo, loader (spinning) ou marca d'água. */
export function Pokeball({
  size = 30,
  spinning = false,
  className = "",
}: {
  size?: number;
  spinning?: boolean;
  className?: string;
}) {
  const band = Math.max(2, Math.round(size * 0.1));
  const btn = Math.round(size * 0.36);
  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-full border-2 border-ink ${
        spinning ? "animate-[pokespin_1s_linear_infinite]" : ""
      } ${className}`}
      style={{
        width: size,
        height: size,
        background:
          "linear-gradient(var(--red) 0 50%, var(--surface) 50% 100%)",
      }}
    >
      <div
        className="absolute inset-x-0 top-1/2 -translate-y-1/2 bg-ink"
        style={{ height: band }}
      />
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink bg-surface"
        style={{ width: btn, height: btn }}
      />
    </div>
  );
}

/** Anel de progresso (conic-gradient) com % no centro. */
export function ProgressRing({
  pct,
  size = 54,
}: {
  pct: number;
  size?: number;
}) {
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full"
      style={{
        width: size,
        height: size,
        background: `conic-gradient(var(--red) ${pct * 3.6}deg, var(--surface-2) 0deg)`,
      }}
    >
      <div
        className="flex items-center justify-center rounded-full bg-surface font-mono text-xs font-bold"
        style={{ width: size - 14, height: size - 14 }}
      >
        {pct}%
      </div>
    </div>
  );
}

/** Barra de progresso fina. */
export function ProgressBar({
  pct,
  className = "",
}: {
  pct: number;
  className?: string;
}) {
  return (
    <div
      className={`h-[7px] overflow-hidden rounded-[5px] bg-surface-2 ${className}`}
    >
      <div
        className="h-full rounded-[5px] bg-red"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

/** Ponto de tipo de Pokémon. */
export function TypeDot({ color, size = 9 }: { color: string; size?: number }) {
  return (
    <span
      className="inline-block shrink-0 rounded-full"
      style={{ width: size, height: size, background: color }}
    />
  );
}

/** Cartão base com bordas/raio do design system. */
export function Card({
  children,
  className = "",
  ...rest
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-card border border-line bg-surface ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

/** Chip selecionável. */
export function Chip({
  children,
  active,
  className = "",
  ...rest
}: { active?: boolean } & React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={`inline-flex h-[34px] cursor-pointer items-center rounded-full px-[14px] text-[13px] font-semibold transition-colors ${
        active
          ? "bg-red text-white"
          : "border border-line-strong bg-surface text-ink-soft hover:border-ink hover:text-ink"
      } ${className}`}
      {...rest}
    >
      {children}
    </span>
  );
}

/** Cores dos tipos pra TypeDot. */
export const TYPE_COLORS: Record<string, string> = {
  Fire: "var(--type-fire)",
  Water: "var(--type-water)",
  Grass: "var(--type-grass)",
  Lightning: "var(--type-electric)",
  Electric: "var(--type-electric)",
  Psychic: "var(--type-psychic)",
  Colorless: "var(--type-normal)",
  Normal: "var(--type-normal)",
  Darkness: "var(--type-dark)",
  Dark: "var(--type-dark)",
  Dragon: "var(--type-dragon)",
  Fairy: "var(--type-psychic)",
  Metal: "var(--type-normal)",
  Fighting: "var(--type-fire)",
};
