import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed";
import DashboardShell from "@/components/DashboardShell";
import DashboardClient from "@/components/DashboardClient";

export default async function DashboardPage() {
  await ensureSeeded();
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const activeSub = await prisma.subscription.findFirst({
    where: { userId: user.id, status: "ACTIVE", endDate: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
    include: { package: true },
  });

  const announcements = await prisma.announcement.findMany({
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  return (
    <DashboardShell userName={user.name}>
      <DashboardClient
        activeSub={
          activeSub
            ? {
                packageName: activeSub.package.name,
                accountType: activeSub.accountType,
                extendedTier: activeSub.package.extendedTier,
                codingTokens: activeSub.package.codingTokens,
                endDate: activeSub.endDate.toISOString(),
              }
            : null
        }
        announcements={announcements.map((a) => ({
          id: a.id,
          title: a.title,
          content: a.content,
          type: a.type,
        }))}
      />
    </DashboardShell>
  );
}
