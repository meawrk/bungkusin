import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { packageSlug, accountType: rawType, durationDays: rawDays, voucherCode, paymentMethod } = await req.json();
    const accountType = rawType === "PRIVATE" ? "PRIVATE" : "SHARED";
    const durationDays = rawDays === 180 ? 180 : rawDays === 90 ? 90 : 30;
    const months = durationDays === 180 ? 6 : durationDays === 90 ? 3 : 1;
    const pkg = await prisma.package.findUnique({ where: { slug: packageSlug } });
    if (!pkg) {
      return NextResponse.json({ error: "Paket tidak ditemukan." }, { status: 404 });
    }

    const unitPrice =
      accountType === "PRIVATE" && pkg.privatePrice > 0 ? pkg.privatePrice : pkg.price;
    const basePrice = unitPrice * months;

    let discount = 0;
    let appliedVoucher: string | null = null;

    if (voucherCode) {
      const code = String(voucherCode).trim().toUpperCase();
      const voucher = await prisma.voucher.findUnique({ where: { code } });
      if (!voucher || !voucher.isActive) {
        return NextResponse.json({ error: "Kode voucher tidak valid." }, { status: 400 });
      }
      const validSlugs = voucher.validFor.split(",");
      if (!validSlugs.includes(pkg.slug)) {
        return NextResponse.json(
          { error: "Voucher hanya berlaku untuk paket Premium, Exclusive, atau Platinum." },
          { status: 400 }
        );
      }
      discount = voucher.discountAmount;
      appliedVoucher = voucher.code;
    }

    const isVA = String(paymentMethod || "").toLowerCase().includes("virtual account");
    const adminFee = isVA ? 4000 : 750 + Math.round(basePrice * 0.007);
    const totalAmount = Math.max(0, basePrice - discount + adminFee);
    const invoiceNumber = `INV${Date.now()}`;

    const order = await prisma.order.create({
      data: {
        invoiceNumber,
        userId: user.id,
        packageId: pkg.id,
        accountType,
        amount: basePrice,
        discount,
        voucherCode: appliedVoucher,
        adminFee,
        totalAmount,
        paymentMethod: paymentMethod || "QRIS",
        status: "PAID",
      },
    });

    const endDate = new Date();
    endDate.setDate(endDate.getDate() + durationDays);

    await prisma.subscription.create({
      data: {
        userId: user.id,
        packageId: pkg.id,
        accountType,
        status: "ACTIVE",
        endDate,
      },
    });

    await prisma.activityLog.create({
      data: {
        userId: user.id,
        action: "PURCHASE_PACKAGE",
        description: `Berlangganan paket ${pkg.name} (${accountType === "PRIVATE" ? "Pribadi" : "Bersama"}) - ${invoiceNumber}`,
        ipAddress: "127.0.0.1",
        userAgent: req.headers.get("user-agent") || "Unknown",
      },
    });

    return NextResponse.json({ order });
  } catch (error) {
    console.error("Checkout error:", error);
    return NextResponse.json({ error: "Gagal memproses pesanan." }, { status: 500 });
  }
}
