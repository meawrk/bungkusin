"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import DashboardShell from "@/components/DashboardShell";

export default function SettingsPage() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.user) {
          setEmail(d.user.email);
          setName(d.user.name);
          setWhatsapp(d.user.whatsapp || "");
        }
      });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg("");
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, whatsapp }),
      });
      if (res.ok) {
        setMsg("Profil berhasil diperbarui!");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <DashboardShell userName={name || "Member"}>
      <div className="rounded-2xl border border-zinc-800/80 liquid-glass p-4 sm:p-6 space-y-6">
        <div>
          <h1 className="text-sm font-bold">
            Email : <span className="lowercase font-semibold text-zinc-200">{email}</span>
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Pastikan detail profil Anda untuk memudahkan informasi dan preferensi terbaru Anda.
          </p>
        </div>

        {msg && (
          <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 px-4 py-2.5 text-xs text-emerald-400">
            {msg}
          </div>
        )}

        <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-xl border border-zinc-800 bg-white/5 backdrop-blur-md p-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-2">
                Nama Pengguna
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg bg-white/5 backdrop-blur-md border border-white/15 px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-400 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-2">
                Nomor WhatsApp
              </label>
              <input
                type="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="081234567890"
                className="w-full rounded-lg bg-white/5 backdrop-blur-md border border-white/15 px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-400 outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="rounded-xl border border-zinc-800 bg-white/5 backdrop-blur-md p-5 flex flex-col justify-between">
            <div>
              <h2 className="text-xs font-semibold text-zinc-300 mb-2">Kata Sandi</h2>
              <p className="text-xs text-zinc-400 mb-4">
                Anda dapat memperbarui kata sandi akun Anda kapan saja melalui halaman atur ulang kata sandi.
              </p>
              <Link
                href="/set-password"
                className="block w-full text-center rounded-lg bg-white/5 backdrop-blur-md border border-white/15 text-white font-bold text-xs py-2.5 hover:bg-white/10 transition"
              >
                Ganti Kata Sandi
              </Link>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="w-full md:w-auto rounded-lg bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913] font-bold text-xs px-10 py-2.5 hover:opacity-90 transition cursor-pointer"
              >
                {loading ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </DashboardShell>
  );
}
