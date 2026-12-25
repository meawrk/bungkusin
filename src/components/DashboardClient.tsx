"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Download,
  AlertTriangle,
  Tag,
  PlayCircle,
  ExternalLink,
  Code2,
  X,
} from "lucide-react";

interface AnnouncementItem {
  id: string;
  title: string;
  content: string;
  type: string;
}

interface ActiveSub {
  packageName: string;
  accountType: string;
  extendedTier: string;
  codingTokens: string;
  endDate: string;
}

export default function DashboardClient({
  activeSub,
  announcements,
}: {
  activeSub: ActiveSub | null;
  announcements: AnnouncementItem[];
}) {
  const router = useRouter();
  const [redeemOpen, setRedeemOpen] = useState(false);
  const [redeemCode, setRedeemCode] = useState("");
  const [redeemMsg, setRedeemMsg] = useState("");
  const [redeemErr, setRedeemErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleRedeem(e: React.FormEvent) {
    e.preventDefault();
    setRedeemErr("");
    setRedeemMsg("");
    setLoading(true);
    try {
      const res = await fetch("/api/subscriptions/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: redeemCode }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRedeemErr(data.error || "Gagal redeem kode.");
        return;
      }
      setRedeemMsg(`Berhasil! Paket ${data.packageName} telah aktif.`);
      setRedeemCode("");
      router.refresh();
    } catch {
      setRedeemErr("Terjadi kesalahan jaringan.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full">
      {/* Unified Dashboard Card: Paket Utama + Unduh Ekstensi */}
      <div className="rounded-2xl border border-zinc-800/80 liquid-glass p-4 sm:p-6 space-y-6">
        <div className="space-y-6">
          <div>
            <h2 className="text-xs font-bold tracking-wider text-zinc-300 mb-2.5">
              Paket Utama
            </h2>
            <div className="rounded-xl border border-zinc-800 bg-white/5 backdrop-blur-md p-4">
              {activeSub ? (
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-extrabold text-blue-300">
                        {activeSub.packageName}
                      </span>
                      <span
                        className={`rounded-full backdrop-blur-md border px-2.5 py-0.5 text-[10px] font-semibold ${
                          activeSub.accountType === "PRIVATE"
                            ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                            : "border-amber-400/30 bg-amber-400/10 text-amber-300"
                        }`}
                      >
                        {activeSub.accountType === "PRIVATE" ? "Pribadi" : "Bersama"}
                      </span>
                    </div>
                    <span className="rounded-full bg-emerald-500/15 text-emerald-400 text-[10px] font-bold px-2.5 py-0.5">
                      Aktif
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-1">
                    Berlaku hingga {new Date(activeSub.endDate).toLocaleDateString("id-ID")}
                  </p>
                </div>
              ) : (
                <p className="text-xs text-zinc-400">Belum ada paket utama aktif.</p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-2.5">
          <Link
            href="/subscription"
            className="block w-full text-center rounded-xl bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913] font-bold text-xs py-3 hover:opacity-90 transition"
          >
            Pembelian Paket Langganan
          </Link>
          <button
            onClick={() => setRedeemOpen(true)}
            className="block w-full text-center rounded-xl bg-white/5 backdrop-blur-md border border-white/15 text-zinc-200 font-bold text-xs py-3 hover:bg-white/10 transition cursor-pointer"
          >
            Redeem Code
          </button>
          <p className="text-[10px] text-zinc-500 text-center pt-1">
            Baca kembali{" "}
            <Link href="/tutorial" className="text-sky-400 hover:underline">
              Syarat & Ketentuan
            </Link>{" "}
            Bungkusin
          </p>
        </div>
        <div className="pt-5 border-t border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold tracking-wider text-zinc-300">
              Unduh Ekstensi
            </h2>
            <span className="text-[11px] text-zinc-400">Versi 4.0.0 - 28 Okt 2026</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <a
              href="/bungkusin-extension.zip"
              download="bungkusin-extension.zip"
              className="flex items-center justify-center gap-2.5 rounded-xl border border-white/15 bg-white/5 backdrop-blur-md px-4 py-3 text-xs font-semibold text-zinc-200 hover:bg-white/10 transition"
            >
              <Download className="w-4 h-4 text-[#7cb3ff]" />
              <span>Unduh Ekstensi</span>
            </a>

            <Link
              href="/tutorial"
              className="flex items-center justify-center gap-2 w-full rounded-xl bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913] font-bold text-xs py-3 hover:opacity-90 transition"
            >
              <PlayCircle className="w-4 h-4" />
              <span>Tonton Video Tutorial</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Redeem Code Modal */}
      {redeemOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
          <div className="w-full max-w-md rounded-2xl bg-[#060913] border border-white/15 shadow-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold">Redeem Code</h3>
              <button
                onClick={() => setRedeemOpen(false)}
                className="text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-zinc-400 mb-4">
              Masukkan kode voucher/gift card Anda (contoh: <code className="text-blue-300">BUNGKUS-VIP-2026</code>).
            </p>
            {redeemErr && (
              <div className="mb-3 rounded-lg bg-red-500/10 border border-red-500/30 px-3 py-2 text-xs text-red-400">
                {redeemErr}
              </div>
            )}
            {redeemMsg && (
              <div className="mb-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 px-3 py-2 text-xs text-emerald-400">
                {redeemMsg}
              </div>
            )}
            <form onSubmit={handleRedeem} className="space-y-4">
              <input
                type="text"
                required
                value={redeemCode}
                onChange={(e) => setRedeemCode(e.target.value)}
                placeholder="BUNGKUS-VIP-2026"
                className="w-full rounded-xl bg-white/5 backdrop-blur-md border border-white/15 px-4 py-2.5 text-sm text-white placeholder:text-zinc-400 outline-none focus:border-[#7cb3ff]"
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913] hover:opacity-90 py-2.5 text-xs font-bold text-white transition cursor-pointer"
              >
                {loading ? "Memproses..." : "Aktifkan Kode"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
