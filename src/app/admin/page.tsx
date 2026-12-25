import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import DashboardShell from "@/components/DashboardShell";
import AdminClient from "@/components/AdminClient";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const accounts = await prisma.appAccount.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <DashboardShell userName={user.name}>
      <AdminClient
        initialAccounts={accounts.map((a) => ({
          id: a.id,
          appName: a.appName,
          accountType: a.accountType,
          label: a.label,
          cookiesJson: a.cookiesJson,
          createdAt: a.createdAt.toISOString(),
        }))}
      />
    </DashboardShell>
  );
}
