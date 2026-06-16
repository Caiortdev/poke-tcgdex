import { redirect } from "next/navigation";
import { PageHeader } from "~/components/page-header";
import { SettingsForm } from "~/components/settings-form";
import { auth } from "~/server/auth";
import { prisma } from "~/server/db";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user) redirect("/sign-in");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      email: true,
      name: true,
      username: true,
      preferredLanguage: true,
      preferredCurrency: true,
      preferredPriceSource: true,
      isPublic: true,
      planTier: true,
    },
  });
  if (!user) redirect("/sign-in");

  return (
    <>
      <PageHeader title="Settings" description="Preferências e perfil" />
      <div className="mx-auto max-w-3xl px-4 py-8 md:px-8">
        <SettingsForm
          user={{
            id: user.id,
            email: user.email,
            name: user.name,
            username: user.username,
            preferredLanguage: user.preferredLanguage,
            preferredCurrency: user.preferredCurrency,
            preferredPriceSource: user.preferredPriceSource,
            isPublic: user.isPublic,
            planTier: user.planTier,
          }}
        />
      </div>
    </>
  );
}
