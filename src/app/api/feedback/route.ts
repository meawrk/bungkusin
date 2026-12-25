import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { rating, category, message } = await req.json();
  if (!message) {
    return NextResponse.json({ error: "Pesan feedback wajib diisi." }, { status: 400 });
  }

  const feedback = await prisma.feedback.create({
    data: {
      userId: user.id,
      rating: Number(rating) || 5,
      category: String(category || "Umum"),
      message: String(message).trim(),
    },
  });

  return NextResponse.json({ feedback });
}
