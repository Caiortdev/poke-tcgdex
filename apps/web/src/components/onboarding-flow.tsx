"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "~/trpc/react";
import { Pokeball } from "~/components/ui";

type LangChoice = "PT" | "EN" | "JA" | "MIX";

const LANG_OPTIONS: { key: LangChoice; flag: string; label: string }[] = [
  { key: "PT", flag: "🇧🇷", label: "Português (BR)" },
  { key: "EN", flag: "🇺🇸", label: "Inglês" },
  { key: "JA", flag: "🇯🇵", label: "Japonês" },
  { key: "MIX", flag: "🌐", label: "Vários (mostrar todos)" },
];

export function OnboardingFlow({ displayName }: { displayName: string | null }) {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [language, setLanguage] = useState<LangChoice>("PT");

  const complete = api.user.completeOnboarding.useMutation({
    onSuccess: () => router.push("/dashboard"),
  });

  function finish() {
    const lang = language === "MIX" ? "PT" : language;
    complete.mutate({ preferredLanguage: lang });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-faint">
        <span className={step >= 1 ? "font-bold text-red" : ""}>
          1. Idioma
        </span>
        <span>→</span>
        <span className={step >= 2 ? "font-bold text-red" : ""}>
          2. Coleções
        </span>
        <span>→</span>
        <span className={step >= 3 ? "font-bold text-red" : ""}>3. Pronto</span>
      </div>

      {step === 1 && (
        <div className="space-y-5">
          <div className="flex items-center gap-3">
            <Pokeball size={36} />
            <div>
              <h1 className="font-display text-2xl font-bold tracking-[-0.03em]">
                Olá{displayName ? `, ${displayName}` : ""} 👋
              </h1>
              <p className="mt-1 text-sm text-ink-soft">
                Qual idioma de carta você coleciona principalmente?
              </p>
            </div>
          </div>

          <ul className="grid grid-cols-2 gap-3">
            {LANG_OPTIONS.map((opt) => {
              const active = language === opt.key;
              return (
                <li key={opt.key}>
                  <button
                    onClick={() => setLanguage(opt.key)}
                    className={`flex w-full items-center gap-3 rounded-card border-2 p-4 text-left transition-colors ${
                      active
                        ? "border-red bg-red-soft"
                        : "border-line bg-surface hover:border-line-strong"
                    }`}
                  >
                    <span className="text-2xl">{opt.flag}</span>
                    <span className="text-sm font-semibold">{opt.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="flex justify-end">
            <button
              onClick={() => setStep(2)}
              className="rounded-[12px] bg-red px-5 py-2.5 text-sm font-bold text-white hover:bg-red-deep"
            >
              Continuar →
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-5">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-[-0.03em]">
              📚 Suas coleções
            </h2>
            <p className="mt-2 text-sm text-ink-soft">
              Vamos te mostrar todas as expansões oficiais e o seu progresso.
              Você pode favoritar ou filtrar depois.
            </p>
          </div>

          <div className="rounded-card border border-line bg-surface-2 p-5">
            <p className="text-sm text-ink">
              ✨ Você verá <strong>todas</strong> as coleções por padrão. Mais
              tarde, em Settings, dá pra restringir.
            </p>
          </div>

          <div className="flex justify-between">
            <button
              onClick={() => setStep(1)}
              className="text-sm text-ink-faint hover:text-ink"
            >
              ← Voltar
            </button>
            <button
              onClick={() => setStep(3)}
              className="rounded-[12px] bg-red px-5 py-2.5 text-sm font-bold text-white hover:bg-red-deep"
            >
              Continuar →
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-5">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-[-0.03em]">
              🎉 Tudo pronto!
            </h2>
            <p className="mt-2 text-sm text-ink-soft">
              Já dá pra começar. Abriu um booster? Use o{" "}
              <strong>Modo Booster</strong>. Carta avulsa?{" "}
              <strong>+ Adicionar carta</strong> em Minha Coleção.
            </p>
          </div>

          <ul className="space-y-2 rounded-card border border-line bg-surface-2 p-5 text-sm">
            <li className="flex items-center gap-2">
              ✅ Idioma:{" "}
              <strong>
                {LANG_OPTIONS.find((o) => o.key === language)?.label}
              </strong>
            </li>
            <li className="flex items-center gap-2">
              📚 Coleções: todas visíveis
            </li>
            <li className="flex items-center gap-2">💰 Moeda: BRL (padrão)</li>
          </ul>

          <div className="flex justify-between">
            <button
              onClick={() => setStep(2)}
              className="text-sm text-ink-faint hover:text-ink"
            >
              ← Voltar
            </button>
            <button
              onClick={finish}
              disabled={complete.isPending}
              className="rounded-[12px] bg-red px-6 py-2.5 text-sm font-bold text-white shadow-[0_4px_14px_color-mix(in_srgb,var(--red)_35%,transparent)] hover:bg-red-deep disabled:opacity-50"
            >
              {complete.isPending ? "Salvando…" : "Bora colecionar! 🚀"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
