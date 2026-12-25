import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || (user.role !== "OWNER" && user.role !== "IT_ADMIN")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const accounts = await prisma.appAccount.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ accounts });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "OWNER" && user.role !== "IT_ADMIN")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { appName, accountType, label, cookiesJson } = await req.json();
  if (!appName || !label || !cookiesJson) {
    return NextResponse.json(
      { error: "Nama aplikasi, label, dan cookie JSON wajib diisi." },
      { status: 400 }
    );
  }

  try {
    const parsed = JSON.parse(String(cookiesJson));
    if (!Array.isArray(parsed)) {
      return NextResponse.json(
        { error: "Format Cookie JSON harus berupa array [ {...} ]." },
        { status: 400 }
      );
    }
  } catch {
    return NextResponse.json(
      { error: "Cookie JSON tidak valid." },
      { status: 400 }
    );
  }

  const created = await prisma.appAccount.create({
    data: {
      appName: String(appName).trim(),
      accountType: accountType === "PRIVATE" ? "PRIVATE" : "SHARED",
      label: String(label).trim(),
      cookiesJson: String(cookiesJson).trim(),
    },
  });

  return NextResponse.json({ account: created });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "OWNER" && user.role !== "IT_ADMIN")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "ID wajib diisi." }, { status: 400 });
  }

  await prisma.appAccount.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
