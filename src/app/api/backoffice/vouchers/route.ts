import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "OWNER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();

  if (body.kind === "REDEEM") {
    const code = String(body.code || "").trim().toUpperCase();
    const packageId = String(body.packageId || "");
    if (!code || !packageId) {
      return NextResponse.json({ error: "Kode dan paket wajib diisi." }, { status: 400 });
    }
    const created = await prisma.redeemCode.create({
      data: { code, packageId },
      include: { package: true },
    });
    return NextResponse.json({ redeemCode: created });
  }

  const code = String(body.code || "").trim().toUpperCase();
  const discountAmount = Number(body.discountAmount || 0);
  const validFor = String(body.validFor || "premium,exclusive,platinum");
  if (!code || discountAmount <= 0) {
    return NextResponse.json({ error: "Kode dan nominal diskon wajib diisi." }, { status: 400 });
  }

  const created = await prisma.voucher.create({
    data: { code, discountAmount, validFor, isActive: true },
  });
  return NextResponse.json({ voucher: created });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "OWNER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID wajib diisi." }, { status: 400 });

  await prisma.voucher.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
