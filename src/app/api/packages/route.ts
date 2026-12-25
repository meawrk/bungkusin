import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed";

export async function GET() {
  await ensureSeeded();
  const packages = await prisma.package.findMany({
    orderBy: { price: "asc" },
  });
  return NextResponse.json({ packages });
}
