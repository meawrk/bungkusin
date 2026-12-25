"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, ArrowLeft } from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!agreed) {
      setError("Anda harus menyetujui syarat dan ketentuan.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, whatsapp, password, confirmPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mendaftar.");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Terjadi kesalahan jaringan.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#060913] text-white flex items-center justify-center relative overflow-hidden px-4 py-10">
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[340px] rounded-full bg-blue-500/20 blur-[130px]" />

      <div className="w-full max-w-md liquid-glass rounded-2xl p-5 sm:p-8 relative z-10">
        <h1 className="text-xl font-bold text-center mb-6 pb-4 border-b border-zinc-800">
          Daftar
        </h1>

        {error && (
          <div className="mb-4 rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-2.5 text-xs text-red-400">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-semibold text-zinc-300 mb-1.5">
              Nama Pengguna
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama Pengguna"
              className="w-full rounded-lg bg-white/5 backdrop-blur-md border border-white/15 hover:border-white/30 focus:border-[#7cb3ff] text-white placeholder:text-zinc-400 px-3.5 py-2.5 text-sm outline-none transition"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-zinc-300 mb-1.5">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="w-full rounded-lg bg-white/5 backdrop-blur-md border border-white/15 hover:border-white/30 focus:border-[#7cb3ff] text-white placeholder:text-zinc-400 px-3.5 py-2.5 text-sm outline-none transition"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-zinc-300 mb-1.5">
              Nomor WhatsApp
            </label>
            <input
              type="tel"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="081234567890"
              className="w-full rounded-lg bg-white/5 backdrop-blur-md border border-white/15 hover:border-white/30 focus:border-[#7cb3ff] text-white placeholder:text-zinc-400 px-3.5 py-2.5 text-sm outline-none transition"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-zinc-300 mb-1.5">
              Kata Sandi
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Kata Sandi"
                className="w-full rounded-lg bg-white/5 backdrop-blur-md border border-white/15 hover:border-white/30 focus:border-[#7cb3ff] text-white placeholder:text-zinc-400 px-3.5 py-2.5 pr-10 text-sm outline-none transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-zinc-300 mb-1.5">
              Verifikasi Kata Sandi
            </label>
            <input
              type={showPassword ? "text" : "password"}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Verifikasi Kata Sandi"
              className="w-full rounded-lg bg-white/5 backdrop-blur-md border border-white/15 hover:border-white/30 focus:border-[#7cb3ff] text-white placeholder:text-zinc-400 px-3.5 py-2.5 text-sm outline-none transition"
            />
          </div>

          <label className="flex items-start gap-2.5 text-xs text-zinc-400 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 rounded border-zinc-600 bg-zinc-800 accent-blue-500"
            />
            <span>
              Saya telah membaca dan menyetujui{" "}
              <span className="text-white font-medium">syarat dan ketentuan</span>{" "}
              Bungkusin
            </span>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913] font-semibold text-sm py-2.5 shadow-lg shadow-blue-500/25 hover:opacity-90 transition disabled:opacity-60 cursor-pointer"
          >
            {loading ? "Memproses..." : "Daftar"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-zinc-400">
          Sudah Punya Akun?{" "}
          <Link href="/login" className="text-[#7cb3ff] hover:text-[#4f8cff] hover:underline font-medium">
            Login Sekarang
          </Link>
        </p>

        <div className="mt-3">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-1.5 w-full rounded-lg bg-white/5 backdrop-blur-md border border-white/15 py-2 text-xs font-medium text-zinc-300 hover:text-white hover:bg-white/10 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Beranda</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
