import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    const { email, password, confirmPassword } = await req.json();

    if (!password || password !== confirmPassword) {
      return NextResponse.json(
        { error: "Kata sandi dan verifikasi harus sama." },
        { status: 400 }
      );
    }

    if (String(password).length < 6) {
      return NextResponse.json(
        { error: "Kata sandi minimal 6 karakter." },
        { status: 400 }
      );
    }

    const targetEmail = user?.email || (email ? String(email).toLowerCase().trim() : null);
    if (!targetEmail) {
      return NextResponse.json(
        { error: "Email tidak ditemukan." },
        { status: 400 }
      );
    }

    const targetUser = await prisma.user.findUnique({ where: { email: targetEmail } });
    if (!targetUser) {
      return NextResponse.json(
        { error: "Akun tidak ditemukan." },
        { status: 404 }
      );
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    await prisma.user.update({
      where: { id: targetUser.id },
      data: { passwordHash },
    });

    await prisma.activityLog.create({
      data: {
        userId: targetUser.id,
        action: "PASSWORD_RESET",
        description: "Kata sandi berhasil diperbarui",
        ipAddress: "127.0.0.1",
        userAgent: req.headers.get("user-agent") || "Unknown",
      },
    });

    return NextResponse.json({ ok: true, message: "Kata sandi berhasil diubah." });
  } catch (error) {
    console.error("Reset password error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server." }, { status: 500 });
  }
}
