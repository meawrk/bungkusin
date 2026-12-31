import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "OWNER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { name, tagline, originalPrice, price, privatePrice, appsList } =
    await req.json();

  const cleanName = String(name || "").trim();
  if (!cleanName) {
    return NextResponse.json({ error: "Nama paket wajib diisi." }, { status: 400 });
  }

  const slug = cleanName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  const appsArray = String(appsList || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const created = await prisma.package.create({
    data: {
      slug: slug || `pkg-${Date.now()}`,
      name: cleanName.toUpperCase(),
      tagline: String(tagline || "Paket langganan praktis").trim(),
      originalPrice: Number(originalPrice) || Number(price) || 0,
      price: Number(price) || 0,
      privatePrice: Number(privatePrice) || 0,
      extendedTier: "Standard",
      codingTokens: "0 token",
      features: JSON.stringify(["Akses 1x klik via ekstensi", "Garansi penuh"]),
      apps: JSON.stringify(appsArray),
      isActive: true,
    },
  });

  return NextResponse.json({ package: created });
}

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "OWNER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id, originalPrice, price, privatePrice, codingTokens, appsList, isActive } =
    await req.json();

  if (!id) {
    return NextResponse.json({ error: "ID paket wajib diisi." }, { status: 400 });
  }

  if (typeof isActive === "boolean" && price === undefined) {
    const updated = await prisma.package.update({
      where: { id },
      data: { isActive },
    });
    return NextResponse.json({ package: updated });
  }

  const appsArray = String(appsList || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const updated = await prisma.package.update({
    where: { id },
    data: {
      originalPrice: Number(originalPrice),
      price: Number(price),
      privatePrice: Number(privatePrice),
      codingTokens: String(codingTokens || "0 token").trim(),
      apps: JSON.stringify(appsArray),
      ...(typeof isActive === "boolean" ? { isActive } : {}),
    },
  });

  return NextResponse.json({ package: updated });
}
