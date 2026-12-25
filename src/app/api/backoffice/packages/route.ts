import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "OWNER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id, originalPrice, price, privatePrice, codingTokens, appsList } =
    await req.json();

  if (!id) {
    return NextResponse.json({ error: "ID paket wajib diisi." }, { status: 400 });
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
    },
  });

  return NextResponse.json({ package: updated });
}
