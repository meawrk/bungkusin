import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const CONFIG_PATH = path.join(process.cwd(), "prisma", "qris-config.json");

export async function GET() {
  try {
    const raw = await fs.readFile(CONFIG_PATH, "utf-8");
    const data = JSON.parse(raw);
    return NextResponse.json({ qrisImage: data.qrisImage || null });
  } catch {
    return NextResponse.json({ qrisImage: null });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const qrisImage = typeof body.qrisImage === "string" ? body.qrisImage.trim() : "";
    if (!qrisImage) {
      return NextResponse.json({ error: "Gambar QRIS tidak boleh kosong." }, { status: 400 });
    }
    await fs.writeFile(CONFIG_PATH, JSON.stringify({ qrisImage }, null, 2), "utf-8");
    return NextResponse.json({ ok: true, qrisImage });
  } catch {
    return NextResponse.json({ error: "Gagal menyimpan gambar QRIS." }, { status: 500 });
  }
}
