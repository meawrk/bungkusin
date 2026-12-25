"use client";

import { useState } from "react";
import { Trash2, Plus, KeyRound } from "lucide-react";

interface AppAccountItem {
  id: string;
  appName: string;
  accountType: string;
  label: string;
  cookiesJson: string;
  createdAt: string;
}

const SAMPLE_COOKIES = `[
  {
    "name": "session_token",
    "value": "paste-cookie-value-disini",
    "domain": ".chatgpt.com",
    "path": "/"
  }
]`;

export default function AdminClient({
  initialAccounts,
}: {
  initialAccounts: AppAccountItem[];
}) {
  const [accounts, setAccounts] = useState<AppAccountItem[]>(initialAccounts);
  const [appName, setAppName] = useState("");
  const [accountType, setAccountType] = useState<"SHARED" | "PRIVATE">("SHARED");
  const [label, setLabel] = useState("");
  const [cookiesJson, setCookiesJson] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setMsg("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appName, accountType, label, cookiesJson }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "Gagal menyimpan akun.");
        return;
      }
      setAccounts([data.account, ...accounts]);
      setAppName("");
      setLabel("");
      setCookiesJson("");
      setMsg("Stok akun & cookie berhasil disimpan!");
    } catch {
      setErr("Terjadi kesalahan jaringan.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/admin/accounts?id=${id}`, { method: "DELETE" });
    if (res.ok) {
      setAccounts(accounts.filter((a) => a.id !== id));
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Left: Form Tambah Stok Akun */}
      <div className="lg:col-span-5 rounded-2xl liquid-glass p-6 h-fit">
        <div className="flex items-center gap-2 mb-1">
          <KeyRound className="w-4 h-4 text-[#7cb3ff]" />
          <h1 className="text-base font-bold">Tambah Stok Akun</h1>
        </div>
        <p className="text-xs text-zinc-400 mb-5">
          Masukkan cookie sesi aplikasi untuk dikirim otomatis ke Extension.
        </p>

        {err && (
          <div className="mb-3 rounded-lg bg-red-500/10 border border-red-500/30 px-3 py-2 text-xs text-red-400">
            {err}
          </div>
        )}
        {msg && (
          <div className="mb-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 px-3 py-2 text-xs text-emerald-400">
            {msg}
          </div>
        )}

        <form onSubmit={handleAdd} className="space-y-3.5">
          <div>
            <label className="block text-[11px] font-semibold text-zinc-300 mb-1">
              Nama Aplikasi
            </label>
            <input
              type="text"
              required
              value={appName}
              onChange={(e) => setAppName(e.target.value)}
              placeholder="Contoh: ChatGPT, Netflix, Canva"
              className="w-full rounded-xl bg-white/5 backdrop-blur-md border border-white/15 px-3.5 py-2 text-xs text-white placeholder:text-zinc-400 outline-none focus:border-[#7cb3ff]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-[11px] font-semibold text-zinc-300 mb-1">
                Tipe Akun
              </label>
              <div className="flex gap-1.5">
                {(["SHARED", "PRIVATE"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setAccountType(t)}
                    className={`flex-1 rounded-lg border py-2 text-[11px] font-semibold transition cursor-pointer ${
                      accountType === t
                        ? "border-blue-500 bg-blue-500/10 text-white"
                        : "border-white/15 bg-white/5 text-zinc-400"
                    }`}
                  >
                    {t === "SHARED" ? "Bersama" : "Pribadi"}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-zinc-300 mb-1">
                Label Slot
              </label>
              <input
                type="text"
                required
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="Akun #1"
                className="w-full rounded-xl bg-white/5 backdrop-blur-md border border-white/15 px-3 py-2 text-xs text-white placeholder:text-zinc-400 outline-none focus:border-[#7cb3ff]"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] font-semibold text-zinc-300">
                Cookie JSON
              </label>
              <button
                type="button"
                onClick={() => setCookiesJson(SAMPLE_COOKIES)}
                className="text-[10px] text-[#7cb3ff] hover:underline cursor-pointer"
              >
                Isi Contoh Format
              </button>
            </div>
            <textarea
              required
              rows={5}
              value={cookiesJson}
              onChange={(e) => setCookiesJson(e.target.value)}
              placeholder='[{"name":"...","value":"...","domain":".chatgpt.com"}]'
              className="w-full rounded-xl bg-white/5 backdrop-blur-md border border-white/15 px-3.5 py-2 text-[11px] font-mono text-white placeholder:text-zinc-400 outline-none focus:border-[#7cb3ff]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913] font-bold text-xs py-2.5 hover:opacity-90 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{loading ? "Menyimpan..." : "Simpan Stok Akun"}</span>
          </button>
        </form>
      </div>

      {/* Right: Daftar Stok Akun */}
      <div className="lg:col-span-7 rounded-2xl liquid-glass p-6">
        <h2 className="text-sm font-bold mb-4">Daftar Stok Akun &amp; Cookie ({accounts.length})</h2>
        <div className="space-y-2.5 max-h-[460px] overflow-y-auto pr-1">
          {accounts.length === 0 ? (
            <p className="text-xs text-zinc-500 text-center py-10">
              Belum ada stok akun tersimpan.
            </p>
          ) : (
            accounts.map((acc) => (
              <div
                key={acc.id}
                className="rounded-xl border border-white/10 bg-white/5 p-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-white">{acc.appName}</span>
                    <span
                      className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                        acc.accountType === "PRIVATE"
                          ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                          : "border-amber-400/30 bg-amber-400/10 text-amber-300"
                      }`}
                    >
                      {acc.accountType === "PRIVATE" ? "Pribadi" : "Bersama"}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-0.5 truncate">
                    {acc.label} • {acc.cookiesJson.slice(0, 45)}...
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleDelete(acc.id)}
                  className="p-2 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-red-500/10 transition cursor-pointer shrink-0"
                  title="Hapus"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
