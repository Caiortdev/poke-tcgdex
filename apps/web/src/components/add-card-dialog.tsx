"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "~/trpc/react";

const TREATMENT_LABELS: Record<string, string> = {
  normal: "Normal",
  reverse_holo: "Reverse Holo",
  holo: "Holo",
  full_art: "Full Art",
  alt_art: "Alt Art",
  special_illustration: "Special Illustration",
  gold: "Gold",
  jumbo: "Jumbo",
  stamped: "Stamped",
};

const LANGUAGE_LABELS: Record<string, string> = {
  EN: "🇺🇸 EN", PT: "🇧🇷 PT", JA: "🇯🇵 JA", ES: "🇪🇸 ES", FR: "🇫🇷 FR",
  DE: "🇩🇪 DE", IT: "🇮🇹 IT", KO: "🇰🇷 KO", ZH: "🇨🇳 ZH",
};

const CONDITIONS = ["NM", "LP", "MP", "HP", "DMG"] as const;
type Cond = (typeof CONDITIONS)[number];

type CandidateCard = {
  id: string;
  number: string;
  name: string;
  rarity: string | null;
  imageSmall: string | null;
  set: { code: string; name: string; language: string };
  variants: { id: string; treatment: string; isFirstEdition: boolean }[];
};

type Step = "form" | "candidates" | "confirm" | "success";

export function AddCardDialog() {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState<Step>("form");

  // form
  const [name, setName] = useState("");
  const [number, setNumber] = useState("");
  const [setCode, setSetCode] = useState("");
  const [hasSubmitted, setHasSubmitted] = useState(false);

  // confirm
  const [picked, setPicked] = useState<CandidateCard | null>(null);
  const [variantId, setVariantId] = useState<string>("");
  const [qty, setQty] = useState(1);
  const [condition, setCondition] = useState<Cond>("NM");
  const [addedCount, setAddedCount] = useState(0);

  const search = api.card.searchByNameAndNumber.useQuery(
    {
      name,
      number: number || undefined,
      setCode: setCode || undefined,
    },
    { enabled: hasSubmitted && step === "candidates" },
  );

  const add = api.userCard.add.useMutation({
    onSuccess: () => {
      setStep("success");
      setAddedCount((c) => c + qty);
      router.refresh();
    },
  });

  function open() {
    setStep("form");
    setHasSubmitted(false);
    setPicked(null);
    setVariantId("");
    setQty(1);
    setCondition("NM");
    dialogRef.current?.showModal();
  }

  function close() {
    dialogRef.current?.close();
  }

  function backToForm() {
    setStep("form");
    setHasSubmitted(false);
  }

  function pickCard(c: CandidateCard) {
    setPicked(c);
    setVariantId(c.variants[0]?.id ?? "");
    setStep("confirm");
  }

  function onSubmitSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setHasSubmitted(true);
    setStep("candidates");
  }

  function onConfirmAdd() {
    if (!variantId) return;
    add.mutate({ cardVariantId: variantId, quantity: qty, condition });
  }

  // Reset state when dialog is closed externally (ESC)
  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    const onClose = () => {
      setName("");
      setNumber("");
      setSetCode("");
      setStep("form");
      setHasSubmitted(false);
      setPicked(null);
      setAddedCount(0);
    };
    el.addEventListener("close", onClose);
    return () => el.removeEventListener("close", onClose);
  }, []);

  return (
    <>
      <button
        onClick={open}
        className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
      >
        + Adicionar carta
      </button>

      <dialog
        ref={dialogRef}
        className="m-0 w-full max-w-2xl rounded-2xl border border-neutral-200 bg-white p-0 shadow-2xl backdrop:bg-black/50 dark:border-neutral-800 dark:bg-neutral-950"
        onClick={(e) => {
          if (e.target === dialogRef.current) close();
        }}
      >
        <div className="max-h-[90vh] overflow-y-auto">
          <header className="sticky top-0 flex items-center justify-between border-b border-neutral-200 bg-white/95 px-5 py-3 backdrop-blur dark:border-neutral-800 dark:bg-neutral-950/95">
            <h2 className="text-base font-semibold">
              {step === "form" && "Adicionar carta"}
              {step === "candidates" && "Escolha a carta"}
              {step === "confirm" && "Confirmar"}
              {step === "success" && "Adicionada!"}
            </h2>
            <button
              onClick={close}
              className="rounded-full p-1 text-neutral-500 hover:bg-neutral-100 dark:hover:bg-neutral-900"
              aria-label="Fechar"
            >
              ✕
            </button>
          </header>

          <div className="p-5">
            {step === "form" && (
              <form onSubmit={onSubmitSearch} className="space-y-4">
                <Field label="Nome da carta *">
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="ex: Charizard ex"
                    autoFocus
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm focus:border-neutral-500 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
                  />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Número (opcional)">
                    <input
                      type="text"
                      value={number}
                      onChange={(e) => setNumber(e.target.value)}
                      placeholder="125 ou 125/197"
                      className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm focus:border-neutral-500 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
                    />
                  </Field>
                  <Field label="Coleção (opcional)">
                    <input
                      type="text"
                      value={setCode}
                      onChange={(e) => setSetCode(e.target.value)}
                      placeholder="ex: B2a-PT"
                      className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm focus:border-neutral-500 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
                    />
                  </Field>
                </div>
                <p className="text-xs text-neutral-500">
                  Formatos de número aceitos: <code>125</code>, <code>125/197</code>, <code>/197</code>, <code>SVI 125</code>.
                </p>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={close}
                    className="rounded-lg border border-neutral-300 px-4 py-2 text-sm dark:border-neutral-700"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={!name.trim()}
                    className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 disabled:opacity-50 dark:bg-white dark:text-neutral-900"
                  >
                    Buscar candidatos →
                  </button>
                </div>
              </form>
            )}

            {step === "candidates" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-neutral-500">
                    Busca: <strong>{name}</strong>
                    {number && (
                      <>
                        {" "}
                        • número: <strong>{number}</strong>
                      </>
                    )}
                  </p>
                  <button
                    onClick={backToForm}
                    className="text-xs text-neutral-500 hover:underline"
                  >
                    ← Refinar busca
                  </button>
                </div>

                {search.isLoading && (
                  <p className="py-8 text-center text-sm text-neutral-500">
                    Buscando candidatos…
                  </p>
                )}

                {!search.isLoading && (search.data?.length ?? 0) === 0 && (
                  <div className="rounded-lg border border-dashed border-neutral-300 p-6 text-center text-sm dark:border-neutral-700">
                    <p className="text-2xl">🔍</p>
                    <p className="mt-2 font-medium">Nada encontrado</p>
                    <p className="mt-1 text-xs text-neutral-500">
                      Tente sem o número, ou com outro idioma.
                    </p>
                  </div>
                )}

                {(search.data?.length ?? 0) > 0 && (
                  <ul className="grid grid-cols-2 gap-3 md:grid-cols-3">
                    {search.data?.map((c) => (
                      <li key={c.id}>
                        <button
                          onClick={() => pickCard(c as CandidateCard)}
                          className="group block w-full overflow-hidden rounded-lg border border-neutral-200 text-left transition-all hover:scale-[1.02] hover:border-emerald-500 dark:border-neutral-800"
                        >
                          <div className="aspect-[5/7] bg-neutral-100 dark:bg-neutral-900">
                            {c.imageSmall ? (
                              <Image
                                src={c.imageSmall}
                                alt={c.name}
                                width={245}
                                height={343}
                                className="h-full w-full object-cover"
                                unoptimized
                              />
                            ) : null}
                          </div>
                          <div className="p-2 text-xs">
                            <p className="truncate font-semibold">{c.name}</p>
                            <p className="truncate text-neutral-500">
                              {c.set.name} • #{c.number}
                            </p>
                            <p className="text-[10px] text-neutral-500">
                              {LANGUAGE_LABELS[c.set.language] ?? c.set.language} •{" "}
                              {c.rarity ?? "?"}
                            </p>
                          </div>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}

            {step === "confirm" && picked && (
              <div className="space-y-5">
                <div className="flex gap-4">
                  <div className="h-32 w-24 flex-shrink-0 overflow-hidden rounded-lg bg-neutral-100 dark:bg-neutral-900">
                    {picked.imageSmall ? (
                      <Image
                        src={picked.imageSmall}
                        alt={picked.name}
                        width={96}
                        height={128}
                        className="h-full w-full object-cover"
                        unoptimized
                      />
                    ) : null}
                  </div>
                  <div className="flex-1 text-sm">
                    <p className="text-base font-semibold">{picked.name}</p>
                    <p className="text-neutral-500">
                      {picked.set.name} • #{picked.number}
                    </p>
                    <p className="text-xs text-neutral-500">
                      {LANGUAGE_LABELS[picked.set.language] ?? picked.set.language} •{" "}
                      {picked.rarity ?? "?"}
                    </p>
                  </div>
                </div>

                <Field label="Variante">
                  <div className="flex flex-wrap gap-2">
                    {picked.variants.map((v) => {
                      const isActive = v.id === variantId;
                      return (
                        <button
                          key={v.id}
                          onClick={() => setVariantId(v.id)}
                          className={[
                            "rounded-full border px-3 py-1.5 text-xs transition-colors",
                            isActive
                              ? "border-emerald-600 bg-emerald-600 text-white"
                              : "border-neutral-300 hover:border-neutral-500 dark:border-neutral-700",
                          ].join(" ")}
                        >
                          {TREATMENT_LABELS[v.treatment] ?? v.treatment}
                          {v.isFirstEdition && " (1st)"}
                        </button>
                      );
                    })}
                  </div>
                </Field>

                <div className="grid grid-cols-2 gap-3">
                  <Field label="Quantidade">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setQty(Math.max(1, qty - 1))}
                        className="h-9 w-9 rounded-lg border border-neutral-300 text-lg dark:border-neutral-700"
                      >
                        −
                      </button>
                      <input
                        type="number"
                        min={1}
                        max={99}
                        value={qty}
                        onChange={(e) => setQty(Number(e.target.value) || 1)}
                        className="w-16 rounded-lg border border-neutral-300 bg-white px-2 py-1.5 text-center text-sm dark:border-neutral-700 dark:bg-neutral-900"
                      />
                      <button
                        onClick={() => setQty(Math.min(99, qty + 1))}
                        className="h-9 w-9 rounded-lg border border-neutral-300 text-lg dark:border-neutral-700"
                      >
                        +
                      </button>
                    </div>
                  </Field>
                  <Field label="Condição">
                    <select
                      value={condition}
                      onChange={(e) => setCondition(e.target.value as Cond)}
                      className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
                    >
                      {CONDITIONS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    onClick={() => setStep("candidates")}
                    className="rounded-lg border border-neutral-300 px-4 py-2 text-sm dark:border-neutral-700"
                  >
                    ← Voltar
                  </button>
                  <button
                    onClick={onConfirmAdd}
                    disabled={add.isPending || !variantId}
                    className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {add.isPending ? "Adicionando…" : "✓ Adicionar à coleção"}
                  </button>
                </div>
              </div>
            )}

            {step === "success" && (
              <div className="py-6 text-center">
                <p className="text-5xl">🎉</p>
                <h3 className="mt-4 text-lg font-bold">Adicionada com sucesso!</h3>
                <p className="mt-1 text-sm text-neutral-500">
                  {addedCount}× {picked?.name}
                </p>
                <div className="mt-6 flex justify-center gap-3">
                  <button
                    onClick={() => {
                      setStep("form");
                      setName("");
                      setNumber("");
                      setSetCode("");
                      setHasSubmitted(false);
                      setPicked(null);
                      setAddedCount(0);
                    }}
                    className="rounded-lg border border-neutral-300 px-4 py-2 text-sm dark:border-neutral-700"
                  >
                    + Adicionar outra
                  </button>
                  <button
                    onClick={close}
                    className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
                  >
                    ✓ Pronto
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </dialog>
    </>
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
      <span className="mb-1 block text-xs font-medium text-neutral-700 dark:text-neutral-300">
        {label}
      </span>
      {children}
    </label>
  );
}
