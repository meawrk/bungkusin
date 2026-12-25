import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const sessionId = searchParams.get("sessionId");
  const all = searchParams.get("all");

  if (all === "1") {
    const user = await getCurrentUser();
    if (!user || (user.role !== "OWNER" && user.role !== "IT_ADMIN")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const thirtyDaysAgo = new Date(Date.now() - 1000 * 60 * 60 * 24 * 30);
    await prisma.chatMessage.deleteMany({
      where: { createdAt: { lt: thirtyDaysAgo } },
    });
    const msgs = await prisma.chatMessage.findMany({
      orderBy: { createdAt: "asc" },
    });
    return NextResponse.json({ messages: msgs });
  }

  if (!sessionId) {
    return NextResponse.json({ messages: [] });
  }

  const messages = await prisma.chatMessage.findMany({
    where: { sessionId },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json({ messages });
}

export async function POST(req: Request) {
  const { sessionId, sender, text, senderName } = await req.json();
  if (!sessionId || !text) {
    return NextResponse.json({ error: "Data tidak lengkap." }, { status: 400 });
  }

  const user = await getCurrentUser();
  const resolvedSender = sender === "admin" ? "admin" : sender === "bot" ? "bot" : "user";
  const resolvedName =
    senderName || user?.name || `Guest-${String(sessionId).slice(-4)}`;

  const created = await prisma.chatMessage.create({
    data: {
      sessionId: String(sessionId),
      senderName: resolvedName,
      sender: resolvedSender,
      text: String(text).trim(),
    },
  });

  return NextResponse.json({ message: created });
}
