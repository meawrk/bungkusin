import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { code } = await req.json();
    if (!code) {
      return NextResponse.json({ error: "Kode redeem wajib diisi." }, { status: 400 });
    }

    const redeem = await prisma.redeemCode.findUnique({
      where: { code: String(code).trim().toUpperCase() },
      include: { package: true },
    });

    if (!redeem || redeem.isUsed) {
      return NextResponse.json(
        { error: "Kode redeem tidak valid atau sudah digunakan." },
        { status: 400 }
      );
    }

    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 30);

    await prisma.$transaction([
      prisma.redeemCode.update({
        where: { id: redeem.id },
        data: { isUsed: true, usedById: user.id, usedAt: new Date() },
      }),
      prisma.subscription.create({
        data: {
          userId: user.id,
          packageId: redeem.packageId,
          status: "ACTIVE",
          endDate,
        },
      }),
      prisma.activityLog.create({
        data: {
          userId: user.id,
          action: "REDEEM_CODE",
          description: `Redeem kode ${redeem.code} untuk paket ${redeem.package.name}`,
          ipAddress: "127.0.0.1",
          userAgent: req.headers.get("user-agent") || "Unknown",
        },
      }),
    ]);

    return NextResponse.json({ ok: true, packageName: redeem.package.name });
  } catch (error) {
    console.error("Redeem error:", error);
    return NextResponse.json({ error: "Gagal melakukan redeem." }, { status: 500 });
  }
}
