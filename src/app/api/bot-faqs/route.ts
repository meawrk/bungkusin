import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

const DEFAULT_FAQS = [
  {
    topic: "Akun",
    reply:
      "Untuk kendala akun (ubah nama, reset kata sandi, atau cek status langganan), Anda bisa langsung ke menu Pengaturan Akun atau Dashboard.",
  },
  {
    topic: "Akses Layanan",
    reply:
      "Pastikan paket langganan Anda berstatus AKTIF, lalu unduh Ekstensi Browser di Dashboard dan ikuti panduan di menu Tutorial untuk akses 1x klik.",
  },
  {
    topic: "Informasi",
    reply:
      "Cek promo terbaru (kode HEMAT10K / BUNGKUSIN) dan update layanan di menu Informasi.",
  },
  {
    topic: "Kendala Teknis",
    reply:
      "Jika ekstensi mengalami kendala, coba refresh halaman atau login ulang di ekstensi. Admin kami juga siap membantu Senin-Sabtu 09.00-22.00 WIB.",
  },
];

export async function GET() {
  const count = await prisma.botFaq.count();
  if (count === 0) {
    await prisma.botFaq.createMany({ data: DEFAULT_FAQS });
  }
  const faqs = await prisma.botFaq.findMany({ orderBy: { createdAt: "asc" } });
  return NextResponse.json({ faqs });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "OWNER" && user.role !== "IT_ADMIN")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { topic, reply } = await req.json();
  if (!topic || !reply) {
    return NextResponse.json({ error: "Topik dan jawaban wajib diisi." }, { status: 400 });
  }

  const created = await prisma.botFaq.upsert({
    where: { topic: String(topic).trim() },
    update: { reply: String(reply).trim() },
    create: { topic: String(topic).trim(), reply: String(reply).trim() },
  });

  return NextResponse.json({ faq: created });
}

export async function DELETE(req: Request) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "OWNER" && user.role !== "IT_ADMIN")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID wajib diisi." }, { status: 400 });

  await prisma.botFaq.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
