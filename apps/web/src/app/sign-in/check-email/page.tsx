export const metadata = { title: "Verifique seu e-mail" };

export default function CheckEmailPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-4 p-6 text-center">
      <h1 className="text-2xl font-bold">📬 Confira seu e-mail</h1>
      <p className="text-sm text-neutral-500">
        Enviamos um link de acesso pro e-mail que você informou. Clique nele pra
        entrar.
      </p>
      <p className="text-xs text-neutral-400">
        Não recebeu? Olhe na pasta de spam ou{" "}
        <a href="/sign-in" className="underline">
          tente novamente
        </a>
        .
      </p>
    </main>
  );
}
