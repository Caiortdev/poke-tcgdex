import { redirect } from "next/navigation";
import { OnboardingFlow } from "~/components/onboarding-flow";
import { auth } from "~/server/auth";
import { prisma } from "~/server/db";

export const metadata = { title: "Bem-vindo!" };

export default async function OnboardingPage() {
  const session = await auth();
  if (!session?.user) redirect("/sign-in");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { onboardingCompletedAt: true, name: true, email: true },
  });
  if (user?.onboardingCompletedAt) redirect("/dashboard");

  return (
    <div className="mx-auto max-w-xl px-4 py-8 md:px-8 md:py-16">
      <OnboardingFlow displayName={user?.name ?? user?.email?.split("@")[0] ?? null} />
    </div>
  );
}
