import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const requests = await prisma.appRequest.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ requests });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { appName, appUrl, reason } = await req.json();
  if (!appName || !reason) {
    return NextResponse.json(
      { error: "Nama aplikasi dan alasan wajib diisi." },
      { status: 400 }
    );
  }

  const created = await prisma.appRequest.create({
    data: {
      userId: user.id,
      appName: String(appName).trim(),
      appUrl: appUrl ? String(appUrl).trim() : null,
      reason: String(reason).trim(),
    },
  });

  await prisma.activityLog.create({
    data: {
      userId: user.id,
      action: "REQUEST_APP",
      description: `Mengajukan request aplikasi: ${created.appName}`,
      ipAddress: "127.0.0.1",
      userAgent: req.headers.get("user-agent") || "Unknown",
    },
  });

  return NextResponse.json({ request: created });
}
