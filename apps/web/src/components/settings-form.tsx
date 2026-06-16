"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card } from "~/components/ui";
import { api } from "~/trpc/react";

const LANGS: { value: string; label: string }[] = [
  { value: "PT", label: "🇧🇷 Português" },
  { value: "EN", label: "🇺🇸 English" },
  { value: "JA", label: "🇯🇵 日本語" },
  { value: "ES", label: "🇪🇸 Español" },
  { value: "FR", label: "🇫🇷 Français" },
  { value: "DE", label: "🇩🇪 Deutsch" },
  { value: "IT", label: "🇮🇹 Italiano" },
  { value: "KO", label: "🇰🇷 한국어" },
  { value: "ZH", label: "🇨🇳 中文" },
];

const CURRENCIES = [
  { value: "BRL", label: "BRL (R$)" },
  { value: "USD", label: "USD ($)" },
  { value: "EUR", label: "EUR (€)" },
  { value: "JPY", label: "JPY (¥)" },
];

const SOURCES = [
  { value: "liga_pokemon", label: "Liga Pokémon (BR)" },
  { value: "tcgplayer", label: "TCGplayer (US)" },
  { value: "cardmarket", label: "Cardmarket (EU)" },
  { value: "card_universe", label: "Card Universe (BR)" },
  { value: "cardrush", label: "Cardrush (JP)" },
  { value: "yuyutei", label: "Yuyutei (JP)" },
];

type User = {
  id: string;
  email: string;
  name: string | null;
  username: string | null;
  preferredLanguage: string;
  preferredCurrency: string;
  preferredPriceSource: string;
  isPublic: boolean;
  planTier: string;
};

const INPUT =
  "h-[42px] w-full rounded-[11px] border-[1.5px] border-line-strong bg-surface px-3 text-sm focus:border-red focus:outline-none focus:ring-4 focus:ring-red-soft";

export function SettingsForm({ user }: { user: User }) {
  const router = useRouter();
  const [language, setLanguage] = useState(user.preferredLanguage);
  const [currency, setCurrency] = useState(user.preferredCurrency);
  const [source, setSource] = useState(user.preferredPriceSource);
  const [username, setUsername] = useState(user.username ?? "");
  const [isPublic, setIsPublic] = useState(user.isPublic);
  const [savedAt, setSavedAt] = useState<Date | null>(null);

  const update = api.user.updatePreferences.useMutation({
    onSuccess: () => {
      setSavedAt(new Date());
      router.refresh();
      setTimeout(() => setSavedAt(null), 3000);
    },
  });

  function save(e: React.FormEvent) {
    e.preventDefault();
    update.mutate({
      preferredLanguage: language as never,
      preferredCurrency: currency as never,
      preferredPriceSource: source as never,
      username: username.trim() || null,
      isPublic,
    });
  }

  return (
    <form onSubmit={save} className="space-y-6">
      <Card className="rounded-panel p-6">
        <h2 className="font-display text-base font-bold">Conta</h2>
        <p className="mt-1 text-xs text-ink-faint">
          {user.email} • plano{" "}
          <span className="font-mono font-bold text-ink">{user.planTier}</span>
        </p>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <Field label="Nome de usuário">
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase())}
              placeholder="caio_collector"
              className={INPUT}
            />
            <p className="mt-1 text-xs text-ink-faint">
              Usado em <code className="font-mono">/u/{"{username}"}</code>. 3-20
              chars, letras/números/_/-.
            </p>
          </Field>

          <Field label="Perfil público">
            <label className="flex h-[42px] items-center gap-3 rounded-[11px] border-[1.5px] border-line-strong bg-surface px-3 text-sm">
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                className="h-4 w-4 accent-red"
              />
              Compartilhar minha coleção publicamente
            </label>
            <p className="mt-1 text-xs text-ink-faint">
              Cria página em <code className="font-mono">/u/{username || "{username}"}</code>.
            </p>
          </Field>
        </div>
      </Card>

      <Card className="rounded-panel p-6">
        <h2 className="font-display text-base font-bold">Preferências</h2>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <Field label="Idioma preferido">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className={INPUT}
            >
              {LANGS.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Moeda preferida">
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className={INPUT}
            >
              {CURRENCIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Fonte de preço">
            <select
              value={source}
              onChange={(e) => setSource(e.target.value)}
              className={INPUT}
            >
              {SOURCES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </Card>

      <div className="flex items-center justify-between">
        <div className="text-xs">
          {savedAt && <span className="font-semibold text-green">✓ Salvo</span>}
          {update.error && (
            <span className="text-red-deep">
              Erro: {update.error.message}
            </span>
          )}
        </div>
        <button
          type="submit"
          disabled={update.isPending}
          className="rounded-[12px] bg-red px-5 py-2.5 text-sm font-bold text-white shadow-[0_4px_14px_color-mix(in_srgb,var(--red)_35%,transparent)] hover:bg-red-deep disabled:opacity-50"
        >
          {update.isPending ? "Salvando…" : "Salvar mudanças"}
        </button>
      </div>
    </form>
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
    <label className="block">
      <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.08em] text-ink-soft">
        {label}
      </span>
      {children}
    </label>
  );
}
