import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed";
import DashboardShell from "@/components/DashboardShell";
import InformationClient from "@/components/InformationClient";

export default async function InformationPage() {
  await ensureSeeded();
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const announcements = await prisma.announcement.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <DashboardShell userName={user.name}>
      <InformationClient
        announcements={announcements.map((a) => ({
          id: a.id,
          title: a.title,
          content: a.content,
          type: a.type,
          createdAt: a.createdAt.toISOString(),
        }))}
      />
    </DashboardShell>
  );
}
