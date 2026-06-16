import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { MobileNav } from "~/components/mobile-nav";
import { Sidebar } from "~/components/sidebar";
import { Topbar } from "~/components/topbar";
import { auth } from "~/server/auth";
import { prisma } from "~/server/db";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  let dbUser: {
    email: string;
    name: string | null;
    onboardingCompletedAt: Date | null;
    copies: number;
  } | null = null;

  if (session?.user) {
    const u = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        email: true,
        name: true,
        onboardingCompletedAt: true,
        _count: { select: { cardCopies: true } },
      },
    });
    if (u) {
      dbUser = {
        email: u.email,
        name: u.name,
        onboardingCompletedAt: u.onboardingCompletedAt,
        copies: u._count.cardCopies,
      };
    }

    const h = await headers();
    const path = h.get("x-pathname") ?? "";
    if (!path.includes("/onboarding") && !dbUser?.onboardingCompletedAt) {
      redirect("/onboarding");
    }
  }

  return (
    <div className="flex min-h-screen bg-paper text-ink">
      <Sidebar
        user={
          dbUser ? { email: dbUser.email, name: dbUser.name, copies: dbUser.copies } : null
        }
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="mx-auto w-full max-w-[1320px] px-[clamp(20px,3.5vw,40px)] pb-24 pt-[clamp(20px,3.5vw,36px)] md:pb-16">
          {children}
        </main>
      </div>
      <MobileNav />
    </div>
  );
}
