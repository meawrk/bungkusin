import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { name, whatsapp } = await req.json();
  if (!name) {
    return NextResponse.json({ error: "Nama pengguna wajib diisi." }, { status: 400 });
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: {
      name: String(name).trim(),
      whatsapp: whatsapp ? String(whatsapp).trim() : null,
    },
    select: { id: true, name: true, email: true, whatsapp: true },
  });

  await prisma.activityLog.create({
    data: {
      userId: user.id,
      action: "UPDATE_PROFILE",
      description: "Memperbarui profil akun",
      ipAddress: "127.0.0.1",
      userAgent: req.headers.get("user-agent") || "Unknown",
    },
  });

  return NextResponse.json({ user: updated });
}
