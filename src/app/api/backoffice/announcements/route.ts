import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "OWNER" && user.role !== "IT_ADMIN")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { title, content, type } = await req.json();
  if (!title || !content) {
    return NextResponse.json(
      { error: "Judul dan isi pengumuman wajib diisi." },
      { status: 400 }
    );
  }

  const created = await prisma.announcement.create({
    data: {
      title: String(title).trim(),
      content: String(content).trim(),
      type: String(type || "INFO"),
    },
  });

  return NextResponse.json({ announcement: created });
}
