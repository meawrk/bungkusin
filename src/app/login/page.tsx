"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Sparkles, ArrowLeft } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("justinsaefullah@gmail.com");
  const [password, setPassword] = useState("password123");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal masuk.");
        return;
      }
      if (data.user?.role === "OWNER" || data.user?.role === "IT_ADMIN") {
        router.push("/backoffice");
      } else {
        router.push("/dashboard");
      }
      router.refresh();
    } catch {
      setError("Terjadi kesalahan jaringan.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#060913] text-white flex items-center justify-center relative overflow-hidden px-4">
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[340px] rounded-full bg-blue-500/20 blur-[130px]" />

      <div className="w-full max-w-md liquid-glass rounded-2xl p-5 sm:p-8 relative z-10">
        <div className="text-center mb-8">
          <p className="text-xs font-semibold text-zinc-400 mb-2">
            Selamat Datang di
          </p>
          <Link href="/" className="inline-flex items-center gap-2 text-2xl font-extrabold tracking-tight">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo-bungkusin.png"
              alt="Bungkusin"
              className="w-8 h-8 rounded-lg object-contain logo-brand"
            />
            <span>Bungkusin</span>
          </Link>
          <p className="text-xs text-zinc-400 mt-2">
            Bungkusin Akses Premiummu hanya dengan 1x klik
          </p>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-2.5 text-xs text-red-400">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-semibold text-zinc-300 mb-1.5">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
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
                placeholder="••••••••"
                className="w-full rounded-lg bg-white/5 backdrop-blur-md border border-white/15 hover:border-white/30 focus:border-[#7cb3ff] text-white placeholder:text-zinc-400 px-3.5 py-2.5 pr-10 text-sm outline-none transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-800"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913] font-semibold text-sm py-2.5 hover:opacity-90 transition disabled:opacity-60 cursor-pointer"
            >
              {loading ? "Memproses..." : "Masuk"}
            </button>
          </div>
        </form>

        <div className="mt-5 text-center space-y-2 text-xs">
          <div>
            <Link href="/set-password" className="text-zinc-300 hover:text-white font-medium">
              Lupa Kata Sandi?
            </Link>
          </div>
          <p className="text-zinc-400">
            Belum Punya Akun?{" "}
            <Link href="/register" className="text-[#7cb3ff] hover:text-[#4f8cff] hover:underline font-medium">
              Daftar Sekarang
            </Link>
          </p>
          <div className="pt-2">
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
    </div>
  );
}
