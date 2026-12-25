"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function SetPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, confirmPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Gagal mengatur ulang kata sandi.");
        return;
      }
      setMessage("Kata sandi berhasil diperbarui! Mengalihkan ke halaman login...");
      setTimeout(() => router.push("/login"), 1500);
    } catch {
      setError("Terjadi kesalahan jaringan.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#060913] text-white flex items-center justify-center relative overflow-hidden px-4">
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[700px] h-[340px] rounded-full bg-blue-500/20 blur-[130px]" />

      <div className="w-full max-w-md liquid-glass rounded-2xl p-8 relative z-10">
        <h1 className="text-xl font-bold text-center mb-2">Atur Kata Sandi Baru</h1>
        <p className="text-xs text-zinc-400 text-center mb-6">
          Masukkan email akun dan kata sandi baru Anda
        </p>

        {error && (
          <div className="mb-4 rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-2.5 text-xs text-red-400">
            {error}
          </div>
        )}
        {message && (
          <div className="mb-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30 px-4 py-2.5 text-xs text-emerald-400">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[11px] font-semibold tracking-wider text-zinc-300 mb-1.5">
              EMAIL AKUN
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="justinsaefullah@gmail.com"
              className="w-full rounded-lg bg-white/5 backdrop-blur-md border border-zinc-700/70 text-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold tracking-wider text-zinc-300 mb-1.5">
              KATA SANDI BARU
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              className="w-full rounded-lg bg-white/5 backdrop-blur-md border border-zinc-700/70 text-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold tracking-wider text-zinc-300 mb-1.5">
              KONFIRMASI KATA SANDI
            </label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Ulangi kata sandi baru"
              className="w-full rounded-lg bg-white/5 backdrop-blur-md border border-zinc-700/70 text-white px-3.5 py-2.5 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913] font-semibold text-sm py-2.5 hover:opacity-90 transition disabled:opacity-60 cursor-pointer"
          >
            {loading ? "MENYIMPAN..." : "SIMPAN KATA SANDI"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-zinc-400">
          <Link href="/login" className="text-[#7cb3ff] hover:text-[#4f8cff] hover:underline font-medium">
            Kembali ke Halaman Login
          </Link>
        </p>
      </div>
    </div>
  );
}
