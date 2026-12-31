"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, X, Sparkles, Code2, Gamepad2, Users, Lock, QrCode } from "lucide-react";

interface PackageItem {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  originalPrice: number;
  price: number;
  privatePrice: number;
  extendedTier: string;
  codingTokens: string;
  isLimited: boolean;
  limitedSeats: number | null;
}

const SLUG_COLORS: Record<string, string> = {
  education: "text-emerald-400",
  premium: "text-sky-400",
  exclusive: "text-amber-400",
  platinum: "text-blue-400",
};

export default function SubscriptionClient({
  packages,
  initialSlug,
}: {
  packages: PackageItem[];
  initialSlug?: string;
}) {
  const router = useRouter();
  const validInitial = packages.some((p) => p.slug === initialSlug) ? initialSlug! : "premium";
  const [selectedSlug, setSelectedSlug] = useState<string>(validInitial);
  const [accountType, setAccountType] = useState<"SHARED" | "PRIVATE">("SHARED");
  const [durationDays, setDurationDays] = useState<30 | 90 | 180>(30);
  const [paymentCategory, setPaymentCategory] = useState<"EWALLET" | "VA">("EWALLET");
  const [paymentMethod, setPaymentMethod] = useState<string>("QRIS GoPay");
  const [voucherInput, setVoucherInput] = useState("");
  const [appliedVoucher, setAppliedVoucher] = useState<{ code: string; discount: number } | null>(null);
  const [voucherError, setVoucherError] = useState("");
  const [loading, setLoading] = useState(false);
  const [qrisOrder, setQrisOrder] = useState<{
    invoiceCode?: string;
    totalAmount?: number;
  } | null>(null);
  const [countdown, setCountdown] = useState(900);
  const [qrisImage, setQrisImage] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/backoffice/qris")
      .then((r) => r.json())
      .then((d) => {
        if (d.qrisImage) setQrisImage(d.qrisImage);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!qrisOrder) return;
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [qrisOrder]);

  const selectedPkg = packages.find((p) => p.slug === selectedSlug) || packages[0];
  const unitPrice =
    accountType === "PRIVATE" && selectedPkg.privatePrice > 0
      ? selectedPkg.privatePrice
      : selectedPkg.price;
  const months = durationDays === 180 ? 6 : durationDays === 90 ? 3 : 1;
  const activePrice = unitPrice * months;
  const adminFee = paymentCategory === "VA" ? 4000 : 750 + Math.round(activePrice * 0.007);
  const discount = appliedVoucher ? appliedVoucher.discount : 0;
  const total = Math.max(0, activePrice - discount + adminFee);

  function handleApplyVoucher() {
    setVoucherError("");
    const code = voucherInput.trim().toUpperCase();
    if (!code) return;
    if (selectedPkg.slug === "education") {
      setVoucherError("Voucher hanya dapat digunakan untuk paket Premium, Exclusive, atau Platinum.");
      return;
    }
    if (code === "HEMAT10K") {
      setAppliedVoucher({ code, discount: 10000 });
    } else if (code === "BUNGKUSIN") {
      setAppliedVoucher({ code, discount: 15000 });
    } else {
      setVoucherError("Kode voucher tidak valid. Coba: HEMAT10K atau BUNGKUSIN");
      setAppliedVoucher(null);
    }
  }

  async function handleCheckout() {
    setLoading(true);
    try {
      const res = await fetch("/api/subscriptions/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          packageSlug: selectedPkg.slug,
          accountType,
          durationDays,
          voucherCode: appliedVoucher?.code || null,
          paymentMethod,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setCountdown(900);
        setQrisOrder(data.order || { totalAmount: total });
      } else {
        const data = await res.json();
        alert(data.error || "Gagal memproses pembelian.");
      }
    } catch {
      alert("Terjadi kesalahan jaringan.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col xl:flex-row gap-5 items-start">
      {/* Left: Pilih Paket */}
      <div className="w-full xl:flex-1 min-w-0 rounded-2xl border border-zinc-800/80 liquid-glass p-4 sm:p-6">
        <h1 className="text-base font-bold pb-4 border-b border-zinc-800">
          Pilih Paket
        </h1>

        <div className="flex items-center gap-2.5 mt-4 mb-4">
          <span className="w-6 h-6 rounded-full bg-[#4f8cff] text-xs font-bold flex items-center justify-center">
            1
          </span>
          <span className="text-xs font-bold text-zinc-200">
            Pilih Tipe Akun
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
          <button
            type="button"
            onClick={() => setAccountType("SHARED")}
            className={`rounded-xl border px-3.5 py-2.5 text-left transition cursor-pointer ${
              accountType === "SHARED"
                ? "border-blue-500 bg-blue-500/10"
                : "border-zinc-800 bg-white/5 backdrop-blur-md hover:border-zinc-700"
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <Users className="w-3.5 h-3.5 text-sky-400" />
              <span>Paket Bersama (Hemat)</span>
            </div>
            <p className="text-[10px] text-zinc-400 mt-0.5">
              Harga termurah, akun dipakai bersama.
            </p>
          </button>

          <button
            type="button"
            onClick={() => setAccountType("PRIVATE")}
            className={`rounded-xl border px-3.5 py-2.5 text-left transition cursor-pointer ${
              accountType === "PRIVATE"
                ? "border-blue-500 bg-blue-500/10"
                : "border-zinc-800 bg-white/5 backdrop-blur-md hover:border-zinc-700"
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <Lock className="w-3.5 h-3.5 text-emerald-400" />
              <span>Paket Pribadi (Privasi)</span>
            </div>
            <p className="text-[10px] text-zinc-400 mt-0.5">
              Akun khusus milik Anda sendiri.
            </p>
          </button>
        </div>

        <div className="flex items-center gap-2.5 mb-3">
          <span className="w-5 h-5 rounded-full bg-[#4f8cff] text-[10px] font-bold flex items-center justify-center">
            2
          </span>
          <span className="text-xs font-bold text-zinc-200">
            Pilih Paket Langganan
          </span>
        </div>

        <div
          className={`grid grid-cols-1 md:grid-cols-2 ${
            packages.length === 1
              ? "xl:grid-cols-1"
              : packages.length === 2
                ? "xl:grid-cols-2"
                : packages.length === 3
                  ? "xl:grid-cols-3"
                  : "xl:grid-cols-4"
          } gap-3`}
        >
          {packages.map((pkg) => {
            const isSelected = pkg.slug === selectedSlug;
            return (
              <div
                key={pkg.slug}
                onClick={() => {
                  setSelectedSlug(pkg.slug);
                  if (pkg.slug === "education") setAppliedVoucher(null);
                }}
                className={`rounded-xl border p-3.5 cursor-pointer transition flex flex-col justify-between ${
                  isSelected
                    ? "border-blue-500 bg-blue-500/10"
                    : "border-zinc-800 bg-white/5 backdrop-blur-md hover:border-zinc-700"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      {pkg.isLimited && (
                        <span className="inline-block rounded-full border border-amber-400/40 bg-amber-400/15 text-amber-300 text-[9px] font-extrabold px-2.5 py-0.5 mb-1.5">
                          LIMITED {pkg.limitedSeats} SEAT ONLY
                        </span>
                      )}
                      <h3 className={`text-base font-extrabold ${SLUG_COLORS[pkg.slug] || "text-white"}`}>
                        {pkg.name}
                      </h3>
                    </div>
                    <div
                      className={`w-4 h-4 rounded border flex items-center justify-center ${
                        isSelected ? "bg-[#4f8cff] border-blue-500" : "border-zinc-600"
                      }`}
                    >
                      {isSelected && <Check className="w-3 h-3 text-white" />}
                    </div>
                  </div>

                  <p className="text-[11px] text-zinc-500 line-through">
                    Rp{(accountType === "PRIVATE" && pkg.privatePrice > 0
                      ? Math.round((pkg.privatePrice * 1.4) / 1000) * 1000
                      : pkg.originalPrice
                    ).toLocaleString("id-ID")}
                  </p>
                  <div className="flex items-baseline gap-1 mb-3">
                    <span className="text-xl font-extrabold">
                      Rp{(accountType === "PRIVATE" && pkg.privatePrice > 0 ? pkg.privatePrice : pkg.price).toLocaleString("id-ID")}
                    </span>
                    <span className="text-[10px] text-zinc-400">/bln</span>
                  </div>

                  <div className="space-y-2 text-xs text-zinc-300 mb-5">
                    {pkg.slug === "education" ? (
                      <>
                        <div className="flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>Akses ChatGPT &amp; Canva</span>
                        </div>
                        <div className="flex items-start gap-2 text-zinc-400">
                          <X className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
                          <span>Layanan Streaming Hiburan (Netflix, Viu, Vidio)</span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>
                            {pkg.slug === "premium"
                              ? "Akses ChatGPT, Canva, Netflix & Viu"
                              : "Semua di Premium + Vidio (Bola & Disney+)"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                          <span>
                            {pkg.slug === "platinum"
                              ? "Prioritas Akun Sepi & Anti-Limit"
                              : "Akses 1x Klik via Ekstensi Browser"}
                          </span>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                <Link
                  href={`/subscription/${pkg.slug}`}
                  onClick={(e) => e.stopPropagation()}
                  className="block w-full text-center rounded-lg bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913] hover:opacity-90 py-2 text-xs font-semibold transition"
                >
                  Lihat Detail
                </Link>
              </div>
            );
          })}
        </div>

        {/* Step 3: Pilih Durasi */}
        <div className="flex items-center gap-2.5 mb-4" style={{ marginTop: "32px" }}>
          <span className="w-6 h-6 rounded-full bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913] text-xs font-bold flex items-center justify-center">
            3
          </span>
          <span className="text-xs font-bold text-zinc-200">
            Pilih Durasi
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-7">
          {([30, 90, 180] as const).map((days) => {
            const active = durationDays === days;
            return (
              <button
                key={days}
                type="button"
                onClick={() => setDurationDays(days)}
                className={`rounded-xl border px-4 py-3.5 flex items-center justify-between transition cursor-pointer ${
                  active
                    ? "border-blue-500 bg-blue-500/10"
                    : "border-zinc-800 bg-white/5 backdrop-blur-md hover:border-zinc-700"
                }`}
              >
                <span className="text-xs font-bold tracking-wider text-white">
                  {days} Hari
                </span>
                <span
                  className={`w-4 h-4 rounded border flex items-center justify-center ${
                    active ? "border-[#7cb3ff] bg-[#4f8cff]" : "border-zinc-600"
                  }`}
                >
                  {active && <Check className="w-3 h-3 text-[#060913]" />}
                </span>
              </button>
            );
          })}
        </div>

        {/* Step 4: Pilih Metode Pembayaran */}
        <div className="flex items-center gap-2.5 mb-4" style={{ marginTop: "32px" }}>
          <span className="w-6 h-6 rounded-full bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913] text-xs font-bold flex items-center justify-center">
            4
          </span>
          <span className="text-xs font-bold text-zinc-200">
            Pilih Metode Pembayaran
          </span>
        </div>

        <button
          type="button"
          onClick={() => setPaymentMethod("QRIS GoPay")}
          className="w-full rounded-xl border border-blue-500 bg-blue-500/10 px-4 py-3.5 flex items-center justify-between gap-3 transition cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-11 h-7 rounded-lg bg-white flex items-center justify-center shrink-0 overflow-hidden px-1.5">
              <QrCode className="w-5 h-5 text-zinc-950" />
            </span>
            <div className="text-left min-w-0">
              <p className="text-xs font-bold text-white truncate">QRIS (GoPay)</p>
              <p className="text-[10px] text-zinc-400 truncate">
                Bisa dibayar dari semua e-wallet &amp; m-banking
              </p>
            </div>
          </div>
          <span className="text-[11px] font-mono text-zinc-300 shrink-0">0,7%</span>
        </button>

        {qrisOrder && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
            <div
              className="w-full rounded-2xl bg-[#060913] border border-white/15 shadow-2xl p-6 space-y-4"
              style={{ maxWidth: "380px" }}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-white">Pembayaran QRIS</h3>
                <button
                  type="button"
                  onClick={() => setQrisOrder(null)}
                  className="text-zinc-400 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>
                  {qrisOrder.invoiceCode ? `Faktur: ${qrisOrder.invoiceCode}` : "QRIS GoPay"}
                </span>
                <span className="font-mono font-semibold text-blue-300">
                  {String(Math.floor(countdown / 60)).padStart(2, "0")}:
                  {String(countdown % 60).padStart(2, "0")}
                </span>
              </div>

              <div className="rounded-xl bg-white/5 border border-white/10 p-3 flex items-center justify-between">
                <span className="text-xs text-zinc-400">Total Bayar</span>
                <span className="text-sm font-bold text-white">
                  Rp {(qrisOrder.totalAmount ?? total).toLocaleString("id-ID")}
                </span>
              </div>

              <div className="rounded-xl bg-white p-4 flex flex-col items-center justify-center text-center">
                {qrisImage ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={qrisImage} alt="QRIS GoPay" className="w-40 h-40 object-contain" />
                ) : (
                  <QrCode className="w-36 h-36 text-zinc-950" />
                )}
                <p className="text-[11px] font-semibold text-zinc-700 mt-2">
                  Scan dengan GoPay, DANA, OVO, ShopeePay, atau m-banking
                </p>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setQrisOrder(null)}
                  className="rounded-xl bg-white/5 backdrop-blur-md border border-white/15 px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-white/10 transition cursor-pointer"
                >
                  Tutup
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQrisOrder(null);
                    router.push("/buy-history");
                    router.refresh();
                  }}
                  className="rounded-xl bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913] px-4 py-2 text-xs font-bold hover:opacity-90 transition cursor-pointer"
                >
                  Saya Sudah Bayar
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Right: Detail Pesanan */}
      <div className="w-full xl:w-[360px] shrink-0 rounded-2xl border border-zinc-800/80 liquid-glass p-4 sm:p-6 h-fit">
        <h2 className="text-sm font-bold pb-4 border-b border-zinc-800">
          Detail Pesanan
        </h2>

        <div className="mt-4 space-y-3 text-xs">
          <div className="flex justify-between">
            <span className="text-zinc-400">Nama Paket</span>
            <span className="font-bold text-white">{selectedPkg.name}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-400">Tipe Akun</span>
            <span className="font-semibold text-blue-300">
              {accountType === "PRIVATE" ? "Pribadi (Privasi)" : "Bersama (Hemat)"}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-400">Durasi</span>
            <span className="text-zinc-200">{durationDays} Hari</span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-400">Metode</span>
            <span className="text-zinc-200">{paymentMethod}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-400">Harga Paket</span>
            <span className="text-zinc-200">Rp {activePrice.toLocaleString("id-ID")}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-400">Diskon Voucher</span>
            <span className="text-emerald-400">
              {discount > 0 ? `- Rp ${discount.toLocaleString("id-ID")}` : "-"}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-400">Biaya Admin</span>
            <span className="text-zinc-200">Rp {adminFee.toLocaleString("id-ID")}</span>
          </div>
        </div>

        <div className="mt-6 pt-5 border-t border-zinc-800">
          <p className="text-[11px] font-bold text-zinc-300 text-center mb-2.5">
            Kode Voucher/Referral
          </p>
          <div className="flex gap-2">
            <input
              type="text"
              value={voucherInput}
              onChange={(e) => setVoucherInput(e.target.value)}
              placeholder="HEMAT10K / BUNGKUSIN"
              className="flex-1 rounded-lg bg-white/5 backdrop-blur-md border border-zinc-800 px-3 py-2 text-xs outline-none focus:border-blue-500"
            />
            <button
              type="button"
              onClick={handleApplyVoucher}
              className="rounded-lg bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913] hover:opacity-90 px-4 py-2 text-xs font-bold text-black transition cursor-pointer"
            >
              Gunakan
            </button>
          </div>
          {voucherError && <p className="text-[10px] text-red-400 mt-1.5">{voucherError}</p>}
          <p className="text-[10px] text-zinc-500 italic mt-2">
            *Voucher hanya dapat digunakan untuk paket Premium, Exclusive, dan Platinum
          </p>
        </div>

        <div className="mt-6 pt-4 border-t border-zinc-800 flex items-center justify-between">
          <span className="text-xs font-bold text-zinc-300">Total</span>
          <span className="text-lg font-extrabold text-white">
            Rp {total.toLocaleString("id-ID")}
          </span>
        </div>

        <button
          onClick={handleCheckout}
          disabled={loading}
          className="mt-5 w-full rounded-xl bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913] font-bold text-xs py-3 hover:opacity-90 transition disabled:opacity-60 cursor-pointer"
        >
          {loading ? "Memproses..." : "Beli Sekarang"}
        </button>
      </div>
    </div>
  );
}
