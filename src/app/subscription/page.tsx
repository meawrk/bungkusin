import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed";
import DashboardShell from "@/components/DashboardShell";
import SubscriptionClient from "@/components/SubscriptionClient";

export default async function SubscriptionPage({
  searchParams,
}: {
  searchParams: Promise<{ paket?: string }>;
}) {
  await ensureSeeded();
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { paket } = await searchParams;

  const packages = await prisma.package.findMany({
    where: { isActive: true },
    orderBy: { price: "asc" },
  });

  return (
    <DashboardShell userName={user.name}>
      <SubscriptionClient
        initialSlug={paket}
        packages={packages.map((p) => ({
          id: p.id,
          slug: p.slug,
          name: p.name,
          tagline: p.tagline,
          originalPrice: p.originalPrice,
          price: p.price,
          privatePrice: p.privatePrice,
          extendedTier: p.extendedTier,
          codingTokens: p.codingTokens,
          isLimited: p.isLimited,
          limitedSeats: p.limitedSeats,
        }))}
      />
    </DashboardShell>
  );
}
