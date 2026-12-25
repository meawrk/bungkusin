"use client";

import { useEffect, useState } from "react";
import DashboardShell from "@/components/DashboardShell";

interface AppRequestItem {
  id: string;
  appName: string;
  appUrl: string | null;
  reason: string;
  status: string;
  createdAt: string;
}

export default function RequestAppPage() {
  const [userName, setUserName] = useState("Member");
  const [appName, setAppName] = useState("");
  const [appUrl, setAppUrl] = useState("");
  const [reason, setReason] = useState("");
  const [requests, setRequests] = useState<AppRequestItem[]>([]);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.user?.name) setUserName(d.user.name);
      });
    fetch("/api/request-app")
      .then((r) => r.json())
      .then((d) => {
        if (d.requests) setRequests(d.requests);
      });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMsg("");
    try {
      const res = await fetch("/api/request-app", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ appName, appUrl, reason }),
      });
      const data = await res.json();
      if (res.ok) {
        setRequests([data.request, ...requests]);
        setAppName("");
        setAppUrl("");
        setReason("");
        setMsg("Request aplikasi berhasil dikirim!");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <DashboardShell userName={userName}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 rounded-2xl border border-zinc-800/80 liquid-glass p-4 sm:p-6 h-fit">
          <h1 className="text-base font-bold mb-1">
            Request App
          </h1>
          <p className="text-xs text-zinc-400 mb-5">
            Aplikasi favorit Anda belum tersedia? Ajukan di sini!
          </p>

          {msg && (
            <div className="mb-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30 px-3 py-2 text-xs text-emerald-400">
              {msg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[11px] font-semibold text-zinc-300 mb-1.5">
                Nama Aplikasi
              </label>
              <input
                type="text"
                required
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                placeholder="Contoh: Cursor Pro / Midjourney"
                className="w-full rounded-xl bg-white/5 backdrop-blur-md border border-zinc-800 px-3.5 py-2.5 text-xs outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-zinc-300 mb-1.5">
                URL Website (Opsional)
              </label>
              <input
                type="url"
                value={appUrl}
                onChange={(e) => setAppUrl(e.target.value)}
                placeholder="https://..."
                className="w-full rounded-xl bg-white/5 backdrop-blur-md border border-zinc-800 px-3.5 py-2.5 text-xs outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-zinc-300 mb-1.5">
                Alasan / Kebutuhan
              </label>
              <textarea
                required
                rows={3}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Jelaskan kebutuhan Anda..."
                className="w-full rounded-xl bg-white/5 backdrop-blur-md border border-zinc-800 px-3.5 py-2.5 text-xs outline-none focus:border-blue-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913] font-bold text-xs py-3 hover:opacity-90 transition cursor-pointer"
            >
              {loading ? "Mengirim..." : "Kirim Request"}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-zinc-800/80 liquid-glass p-4 sm:p-6">
          <h2 className="text-sm font-bold mb-4">
            Riwayat Request Saya
          </h2>
          <div className="space-y-3">
            {requests.length === 0 ? (
              <p className="text-xs text-zinc-500 py-6 text-center">
                Belum ada request aplikasi.
              </p>
            ) : (
              requests.map((r) => (
                <div
                  key={r.id}
                  className="rounded-xl border border-zinc-800 bg-white/5 backdrop-blur-md p-4 flex items-start justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-bold text-white">{r.appName}</p>
                    <p className="text-xs text-zinc-400 mt-1">{r.reason}</p>
                  </div>
                  <span className="rounded-full bg-amber-500/15 text-amber-300 text-[10px] font-bold px-2.5 py-0.5">
                    {r.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
