import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed";
import BackofficeClient from "@/components/BackofficeClient";

export default async function BackofficePage() {
  await ensureSeeded();
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "OWNER" && user.role !== "IT_ADMIN") {
    redirect("/dashboard");
  }

  const [
    orders,
    activeSubs,
    accounts,
    packages,
    appRequests,
    feedbacks,
    vouchers,
    redeemCodes,
    members,
  ] = await Promise.all([
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      take: 15,
      include: { user: true, package: true },
    }),
    prisma.subscription.count({
      where: { status: "ACTIVE", endDate: { gt: new Date() } },
    }),
    prisma.appAccount.findMany({
      orderBy: { createdAt: "desc" },
    }),
    prisma.package.findMany({
      orderBy: { price: "asc" },
    }),
    prisma.appRequest.findMany({
      orderBy: { createdAt: "desc" },
      include: { user: true },
    }),
    prisma.feedback.findMany({
      orderBy: { createdAt: "desc" },
      include: { user: true },
    }),
    prisma.voucher.findMany(),
    prisma.redeemCode.findMany({
      orderBy: { createdAt: "desc" },
      include: { package: true },
    }),
    prisma.user.findMany({
      where: { role: "MEMBER" },
      orderBy: { createdAt: "desc" },
      include: {
        subscriptions: {
          where: { status: "ACTIVE", endDate: { gt: new Date() } },
          orderBy: { createdAt: "desc" },
          take: 1,
          include: { package: true },
        },
      },
    }),
  ]);

  const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <BackofficeClient
      userName={user.name}
      role={user.role as "OWNER" | "IT_ADMIN"}
      totalRevenue={totalRevenue}
      totalOrders={orders.length}
      activeSubs={activeSubs}
      recentOrders={orders.map((o) => ({
        id: o.id,
        invoiceNumber: o.invoiceNumber,
        userEmail: o.user.email,
        packageName: o.package.name,
        accountType: o.accountType,
        totalAmount: o.totalAmount,
        createdAt: o.createdAt.toISOString(),
      }))}
      initialAccounts={accounts.map((a) => ({
        id: a.id,
        appName: a.appName,
        accountType: a.accountType,
        label: a.label,
        cookiesJson: a.cookiesJson,
        createdAt: a.createdAt.toISOString(),
      }))}
      initialPackages={packages.map((p) => ({
        id: p.id,
        slug: p.slug,
        name: p.name,
        originalPrice: p.originalPrice,
        price: p.price,
        privatePrice: p.privatePrice,
        codingTokens: p.codingTokens,
        appsList: (JSON.parse(p.apps) as string[]).join(", "),
      }))}
      initialRequests={appRequests.map((r) => ({
        id: r.id,
        userName: r.user.name,
        userEmail: r.user.email,
        appName: r.appName,
        reason: r.reason,
        status: r.status,
      }))}
      initialFeedbacks={feedbacks.map((f) => ({
        id: f.id,
        userName: f.user.name,
        rating: f.rating,
        category: f.category,
        message: f.message,
      }))}
      initialVouchers={vouchers.map((v) => ({
        id: v.id,
        code: v.code,
        discountAmount: v.discountAmount,
        validFor: v.validFor,
      }))}
      initialRedeemCodes={redeemCodes.map((c) => ({
        id: c.id,
        code: c.code,
        packageName: c.package.name,
        isUsed: c.isUsed,
      }))}
      members={members.map((m) => ({
        id: m.id,
        name: m.name,
        email: m.email,
        whatsapp: m.whatsapp || "-",
        activePackage: m.subscriptions[0]?.package.name || null,
        accountType: m.subscriptions[0]?.accountType || null,
        endDate: m.subscriptions[0]?.endDate.toISOString() || null,
      }))}
    />
  );
}
