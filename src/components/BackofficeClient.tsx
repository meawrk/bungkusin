"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  TrendingUp,
  KeyRound,
  Megaphone,
  LogOut,
  ArrowLeft,
  SlidersHorizontal,
  MessageSquarePlus,
  Ticket,
  Users,
  Trash2,
  Star,
  Bot,
  MessagesSquare,
} from "lucide-react";
import AdminClient from "./AdminClient";
import ThemeToggle from "./ThemeToggle";

interface OrderSummary {
  id: string;
  invoiceNumber: string;
  userEmail: string;
  packageName: string;
  accountType: string;
  totalAmount: number;
  createdAt: string;
}

interface AppAccountItem {
  id: string;
  appName: string;
  accountType: string;
  label: string;
  cookiesJson: string;
  createdAt: string;
}

interface PackageEditItem {
  id: string;
  slug: string;
  name: string;
  originalPrice: number;
  price: number;
  privatePrice: number;
  codingTokens: string;
  appsList: string;
}

interface RequestItem {
  id: string;
  userName: string;
  userEmail: string;
  appName: string;
  reason: string;
  status: string;
}

interface FeedbackItem {
  id: string;
  userName: string;
  rating: number;
  category: string;
  message: string;
}

interface VoucherItem {
  id: string;
  code: string;
  discountAmount: number;
  validFor: string;
}

interface RedeemItem {
  id: string;
  code: string;
  packageName: string;
  isUsed: boolean;
}

interface MemberItem {
  id: string;
  name: string;
  email: string;
  whatsapp: string;
  activePackage: string | null;
  accountType: string | null;
  endDate: string | null;
}

export default function BackofficeClient({
  userName,
  role,
  totalRevenue,
  totalOrders,
  activeSubs,
  recentOrders,
  initialAccounts,
  initialPackages,
  initialRequests,
  initialFeedbacks,
  initialVouchers,
  initialRedeemCodes,
  members,
}: {
  userName: string;
  role: "OWNER" | "IT_ADMIN";
  totalRevenue: number;
  totalOrders: number;
  activeSubs: number;
  recentOrders: OrderSummary[];
  initialAccounts: AppAccountItem[];
  initialPackages: PackageEditItem[];
  initialRequests: RequestItem[];
  initialFeedbacks: FeedbackItem[];
  initialVouchers: VoucherItem[];
  initialRedeemCodes: RedeemItem[];
  members: MemberItem[];
}) {
  const router = useRouter();
  const isOwner = role === "OWNER";
  const [tab, setTab] = useState<
    "overview" | "packages" | "requests" | "vouchers" | "members" | "accounts" | "announcements" | "botfaq" | "livechat" | "qris"
  >(isOwner ? "overview" : "accounts");
  const [botFaqs, setBotFaqs] = useState<{ id: string; topic: string; reply: string }[]>([]);
  const [botTopic, setBotTopic] = useState("");
  const [botReply, setBotReply] = useState("");
  const [chatMessages, setChatMessages] = useState<
    { id: string; sessionId: string; senderName: string; sender: string; text: string; createdAt: string }[]
  >([]);
  const [activeChatSid, setActiveChatSid] = useState("");
  const [adminReply, setAdminReply] = useState("");
  const [qrisImage, setQrisImage] = useState("");
  const [qrisSaving, setQrisSaving] = useState(false);
  const [newPkgName, setNewPkgName] = useState("");
  const [newPkgTagline, setNewPkgTagline] = useState("");
  const [newPkgOriginalPrice, setNewPkgOriginalPrice] = useState("");
  const [newPkgPrice, setNewPkgPrice] = useState("");
  const [newPkgPrivatePrice, setNewPkgPrivatePrice] = useState("");
  const [newPkgApps, setNewPkgApps] = useState("");
  const [addingPkg, setAddingPkg] = useState(false);

  useEffect(() => {
    fetch("/api/backoffice/qris")
      .then((r) => r.json())
      .then((d) => {
        if (d.qrisImage) setQrisImage(d.qrisImage);
      })
      .catch(() => {});

    fetch("/api/bot-faqs")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.faqs)) setBotFaqs(d.faqs);
      })
      .catch(() => {});

    const loadChats = () => {
      fetch("/api/chat?all=1")
        .then((r) => r.json())
        .then((d) => {
          if (Array.isArray(d.messages)) {
            setChatMessages(d.messages);
            if (!activeChatSid && d.messages.length > 0) {
              setActiveChatSid(d.messages[0].sessionId);
            }
          }
        })
        .catch(() => {});
    };
    loadChats();
    const timer = setInterval(loadChats, 5000);
    return () => clearInterval(timer);
  }, [activeChatSid]);
  const [packages, setPackages] = useState<PackageEditItem[]>(initialPackages);
  const [pkgMsg, setPkgMsg] = useState("");
  const [requests, setRequests] = useState<RequestItem[]>(initialRequests);
  const [vouchers, setVouchers] = useState<VoucherItem[]>(initialVouchers);
  const [redeemCodes, setRedeemCodes] = useState<RedeemItem[]>(initialRedeemCodes);
  const [newVoucherCode, setNewVoucherCode] = useState("");
  const [newVoucherDisc, setNewVoucherDisc] = useState("10000");
  const [newRedeemCode, setNewRedeemCode] = useState("");
  const [newRedeemPkgId, setNewRedeemPkgId] = useState(initialPackages[0]?.id || "");

  const [annTitle, setAnnTitle] = useState("");
  const [annContent, setAnnContent] = useState("");
  const [annType, setAnnType] = useState("INFO");
  const [annMsg, setAnnMsg] = useState("");

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  async function handlePostAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    setAnnMsg("");
    const res = await fetch("/api/backoffice/announcements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: annTitle, content: annContent, type: annType }),
    });
    if (res.ok) {
      setAnnTitle("");
      setAnnContent("");
      setAnnMsg("Pengumuman berhasil diposting ke halaman Informasi!");
    }
  }

  return (
    <div className="min-h-screen bg-[#060913] text-white px-4 sm:px-6 py-6 relative overflow-x-clip">
      <div className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[900px] h-[260px] rounded-full bg-blue-500/20 blur-[140px]" />

      <div className="mx-auto max-w-6xl space-y-6 relative z-10">
        {/* Backoffice Header */}
        <header className="rounded-2xl liquid-glass px-5 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo-bungkusin.png"
              alt="Bungkusin"
              className="w-8 h-8 rounded-lg object-contain logo-brand"
            />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold">Bungkusin Backoffice</h1>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                    isOwner
                      ? "border-amber-400/40 bg-amber-400/15 text-amber-300"
                      : "border-sky-400/40 bg-sky-400/15 text-sky-300"
                  }`}
                >
                  {isOwner ? "OWNER" : "TIM IT"}
                </span>
              </div>
              <p className="text-[11px] text-zinc-400">Login sebagai {userName}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/5 border border-white/15 px-3.5 py-2 text-xs font-medium text-zinc-200 hover:bg-white/10 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Beranda</span>
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-xl bg-red-500/10 border border-red-500/25 px-3.5 py-2 text-xs font-semibold text-red-400 hover:bg-red-500/20 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar</span>
            </button>
          </div>
        </header>

        {/* Role-based Tabs */}
        <div className="flex flex-wrap gap-2">
          {isOwner && (
            <>
              <button
                type="button"
                onClick={() => setTab("overview")}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition cursor-pointer ${
                  tab === "overview"
                    ? "bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913]"
                    : "bg-white/5 border border-white/15 text-zinc-300 hover:bg-white/10"
                }`}
              >
                <TrendingUp className="w-4 h-4" />
                <span>Ringkasan &amp; Transaksi</span>
              </button>

              <button
                type="button"
                onClick={() => setTab("packages")}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition cursor-pointer ${
                  tab === "packages"
                    ? "bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913]"
                    : "bg-white/5 border border-white/15 text-zinc-300 hover:bg-white/10"
                }`}
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>Kelola Harga &amp; Aplikasi</span>
              </button>

              <button
                type="button"
                onClick={() => setTab("requests")}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition cursor-pointer ${
                  tab === "requests"
                    ? "bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913]"
                    : "bg-white/5 border border-white/15 text-zinc-300 hover:bg-white/10"
                }`}
              >
                <MessageSquarePlus className="w-4 h-4" />
                <span>Request &amp; Feedback</span>
              </button>

              <button
                type="button"
                onClick={() => setTab("vouchers")}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition cursor-pointer ${
                  tab === "vouchers"
                    ? "bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913]"
                    : "bg-white/5 border border-white/15 text-zinc-300 hover:bg-white/10"
                }`}
              >
                <Ticket className="w-4 h-4" />
                <span>Voucher &amp; Redeem</span>
              </button>

              <button
                type="button"
                onClick={() => setTab("members")}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition cursor-pointer ${
                  tab === "members"
                    ? "bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913]"
                    : "bg-white/5 border border-white/15 text-zinc-300 hover:bg-white/10"
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Daftar Member</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => setTab("accounts")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition cursor-pointer ${
              tab === "accounts"
                ? "bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913]"
                : "bg-white/5 border border-white/15 text-zinc-300 hover:bg-white/10"
            }`}
          >
            <KeyRound className="w-4 h-4" />
            <span>Stok Akun &amp; Cookie</span>
          </button>

          <button
            type="button"
            onClick={() => setTab("announcements")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition cursor-pointer ${
              tab === "announcements"
                ? "bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913]"
                : "bg-white/5 border border-white/15 text-zinc-300 hover:bg-white/10"
            }`}
          >
            <Megaphone className="w-4 h-4" />
            <span>Posting Informasi</span>
          </button>

          <button
            type="button"
            onClick={() => setTab("botfaq")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition cursor-pointer ${
              tab === "botfaq"
                ? "bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913]"
                : "bg-white/5 border border-white/15 text-zinc-300 hover:bg-white/10"
            }`}
          >
            <Bot className="w-4 h-4" />
            <span>Chatbot FAQ</span>
          </button>

          <button
            type="button"
            onClick={() => setTab("livechat")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition cursor-pointer ${
              tab === "livechat"
                ? "bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913]"
                : "bg-white/5 border border-white/15 text-zinc-300 hover:bg-white/10"
            }`}
          >
            <MessagesSquare className="w-4 h-4" />
            <span>Live Chat CS</span>
          </button>

          {isOwner && (
            <button
              type="button"
              onClick={() => setTab("qris")}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition cursor-pointer ${
                tab === "qris"
                  ? "bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913]"
                  : "bg-white/5 border border-white/15 text-zinc-300 hover:bg-white/10"
              }`}
            >
              <span>Pengaturan QRIS</span>
            </button>
          )}
        </div>

        {/* Tab Content */}
        {tab === "overview" && isOwner && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-2xl liquid-glass p-5">
                <p className="text-xs text-zinc-400">Total Pemasukan</p>
                <p className="text-2xl font-bold text-white mt-1">
                  Rp {totalRevenue.toLocaleString("id-ID")}
                </p>
              </div>
              <div className="rounded-2xl liquid-glass p-5">
                <p className="text-xs text-zinc-400">Total Transaksi</p>
                <p className="text-2xl font-bold text-white mt-1">{totalOrders}</p>
              </div>
              <div className="rounded-2xl liquid-glass p-5">
                <p className="text-xs text-zinc-400">Langganan Aktif</p>
                <p className="text-2xl font-bold text-emerald-400 mt-1">{activeSubs}</p>
              </div>
            </div>

            <div className="rounded-2xl liquid-glass p-6">
              <h2 className="text-sm font-bold mb-4">Transaksi Terbaru</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-zinc-400">
                      <th className="py-2.5 pr-4">Invoice</th>
                      <th className="py-2.5 pr-4">Email User</th>
                      <th className="py-2.5 pr-4">Paket</th>
                      <th className="py-2.5 pr-4">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {recentOrders.map((o) => (
                      <tr key={o.id}>
                        <td className="py-3 pr-4 font-mono">{o.invoiceNumber}</td>
                        <td className="py-3 pr-4 text-zinc-300">{o.userEmail}</td>
                        <td className="py-3 pr-4">
                          {o.packageName} ({o.accountType === "PRIVATE" ? "Pribadi" : "Bersama"})
                        </td>
                        <td className="py-3 pr-4 font-semibold">
                          Rp {o.totalAmount.toLocaleString("id-ID")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {tab === "packages" && isOwner && (
          <div className="space-y-5">
            {pkgMsg && (
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-4 py-2.5 text-xs text-emerald-400">
                {pkgMsg}
              </div>
            )}

            {/* Form Tambah Paket Baru */}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setAddingPkg(true);
                setPkgMsg("");
                try {
                  const res = await fetch("/api/backoffice/packages", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      name: newPkgName,
                      tagline: newPkgTagline,
                      originalPrice: Number(newPkgOriginalPrice) || 0,
                      price: Number(newPkgPrice) || 0,
                      privatePrice: Number(newPkgPrivatePrice) || 0,
                      appsList: newPkgApps,
                    }),
                  });
                  const data = await res.json();
                  if (res.ok && data.package) {
                    setPackages((prev) => [...prev, { ...data.package, appsList: newPkgApps }]);
                    setNewPkgName("");
                    setNewPkgTagline("");
                    setNewPkgOriginalPrice("");
                    setNewPkgPrice("");
                    setNewPkgPrivatePrice("");
                    setNewPkgApps("");
                    setPkgMsg(`Paket ${data.package.name} berhasil ditambahkan!`);
                  }
                } finally {
                  setAddingPkg(false);
                }
              }}
              className="rounded-2xl liquid-glass p-5 space-y-3"
            >
              <h3 className="text-xs font-bold text-white">Tambah Paket Baru</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                <input
                  required
                  value={newPkgName}
                  onChange={(e) => setNewPkgName(e.target.value)}
                  placeholder="Nama Paket (misal: PLATINUM)"
                  className="rounded-lg bg-white/5 border border-white/15 px-3 py-2 text-xs text-white outline-none focus:border-[#7cb3ff]"
                />
                <input
                  value={newPkgTagline}
                  onChange={(e) => setNewPkgTagline(e.target.value)}
                  placeholder="Tagline singkat"
                  className="rounded-lg bg-white/5 border border-white/15 px-3 py-2 text-xs text-white outline-none focus:border-[#7cb3ff]"
                />
                <input
                  value={newPkgApps}
                  onChange={(e) => setNewPkgApps(e.target.value)}
                  placeholder="Aplikasi (pisahkan koma: ChatGPT, Netflix)"
                  className="rounded-lg bg-white/5 border border-white/15 px-3 py-2 text-xs text-white outline-none focus:border-[#7cb3ff]"
                />
                <input
                  type="number"
                  value={newPkgOriginalPrice}
                  onChange={(e) => setNewPkgOriginalPrice(e.target.value)}
                  placeholder="Harga Coret (Rp)"
                  className="rounded-lg bg-white/5 border border-white/15 px-3 py-2 text-xs text-white outline-none focus:border-[#7cb3ff]"
                />
                <input
                  type="number"
                  required
                  value={newPkgPrice}
                  onChange={(e) => setNewPkgPrice(e.target.value)}
                  placeholder="Harga Bersama (Rp)"
                  className="rounded-lg bg-white/5 border border-white/15 px-3 py-2 text-xs text-white outline-none focus:border-[#7cb3ff]"
                />
                <input
                  type="number"
                  value={newPkgPrivatePrice}
                  onChange={(e) => setNewPkgPrivatePrice(e.target.value)}
                  placeholder="Harga Pribadi (Rp)"
                  className="rounded-lg bg-white/5 border border-white/15 px-3 py-2 text-xs text-white outline-none focus:border-[#7cb3ff]"
                />
              </div>
              <button
                type="submit"
                disabled={addingPkg}
                className="rounded-xl bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913] font-bold text-xs px-5 py-2 hover:opacity-90 transition cursor-pointer disabled:opacity-50"
              >
                {addingPkg ? "Menambahkan..." : "+ Tambah Paket"}
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {packages.map((pkg, idx) => {
                const isVisible = (pkg as { isActive?: boolean }).isActive !== false;
                return (
                <div key={pkg.id} className={`rounded-2xl liquid-glass p-5 space-y-3.5 ${!isVisible ? "opacity-60" : ""}`}>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-[#7cb3ff]">{pkg.name}</h3>
                      <span className="text-[11px] text-zinc-400">/{pkg.slug}</span>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        const nextActive = !isVisible;
                        const res = await fetch("/api/backoffice/packages", {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ id: pkg.id, isActive: nextActive }),
                        });
                        if (res.ok) {
                          const next = [...packages];
                          (next[idx] as { isActive?: boolean }).isActive = nextActive;
                          setPackages(next);
                          setPkgMsg(`Paket ${pkg.name} ${nextActive ? "ditampilkan" : "disembunyikan"} di landing page.`);
                        }
                      }}
                      className={`rounded-lg px-3 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                        isVisible
                          ? "bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/25"
                          : "bg-zinc-800 border border-white/15 text-zinc-400 hover:text-white"
                      }`}
                    >
                      {isVisible ? "Tampil di Web" : "Disembunyikan"}
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-[10px] text-zinc-400 mb-1">Harga Coret</label>
                      <input
                        type="number"
                        value={pkg.originalPrice}
                        onChange={(e) => {
                          const next = [...packages];
                          next[idx].originalPrice = Number(e.target.value);
                          setPackages(next);
                        }}
                        className="w-full rounded-lg bg-white/5 border border-white/15 px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#7cb3ff]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-zinc-400 mb-1">Harga Bersama</label>
                      <input
                        type="number"
                        value={pkg.price}
                        onChange={(e) => {
                          const next = [...packages];
                          next[idx].price = Number(e.target.value);
                          setPackages(next);
                        }}
                        className="w-full rounded-lg bg-white/5 border border-white/15 px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#7cb3ff]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-zinc-400 mb-1">Harga Pribadi</label>
                      <input
                        type="number"
                        value={pkg.privatePrice}
                        onChange={(e) => {
                          const next = [...packages];
                          next[idx].privatePrice = Number(e.target.value);
                          setPackages(next);
                        }}
                        className="w-full rounded-lg bg-white/5 border border-white/15 px-2.5 py-1.5 text-xs text-white outline-none focus:border-[#7cb3ff]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] text-zinc-400 mb-1">Kuota Token Coding</label>
                    <input
                      type="text"
                      value={pkg.codingTokens}
                      onChange={(e) => {
                        const next = [...packages];
                        next[idx].codingTokens = e.target.value;
                        setPackages(next);
                      }}
                      className="w-full rounded-lg bg-white/5 border border-white/15 px-3 py-1.5 text-xs text-white outline-none focus:border-[#7cb3ff]"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-zinc-400 mb-1">
                      Daftar Aplikasi (pisahkan dengan koma)
                    </label>
                    <textarea
                      rows={3}
                      value={pkg.appsList}
                      onChange={(e) => {
                        const next = [...packages];
                        next[idx].appsList = e.target.value;
                        setPackages(next);
                      }}
                      className="w-full rounded-lg bg-white/5 border border-white/15 px-3 py-1.5 text-xs text-white outline-none focus:border-[#7cb3ff]"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={async () => {
                      setPkgMsg("");
                      const res = await fetch("/api/backoffice/packages", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(pkg),
                      });
                      if (res.ok) {
                        setPkgMsg(`Paket ${pkg.name} berhasil diperbarui!`);
                      }
                    }}
                    className="w-full rounded-xl bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913] font-bold text-xs py-2 hover:opacity-90 transition cursor-pointer"
                  >
                    Simpan Perubahan {pkg.name}
                  </button>
                </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === "requests" && isOwner && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-2xl liquid-glass p-6 space-y-3">
              <h2 className="text-sm font-bold">Request App ({requests.length})</h2>
              {requests.length === 0 ? (
                <p className="text-xs text-zinc-500 py-6 text-center">Belum ada request.</p>
              ) : (
                requests.map((r) => (
                  <div key={r.id} className="rounded-xl border border-white/10 bg-white/5 p-3.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{r.appName}</span>
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold">
                        {r.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-400">{r.reason} — <span className="text-zinc-300">{r.userName}</span></p>
                    <div className="flex gap-2 pt-1">
                      {(["APPROVED", "REJECTED"] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={async () => {
                            const res = await fetch("/api/backoffice/requests", {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ id: r.id, status: st }),
                            });
                            if (res.ok) {
                              setRequests(requests.map((x) => (x.id === r.id ? { ...x, status: st } : x)));
                            }
                          }}
                          className={`rounded-lg px-3 py-1 text-[10px] font-semibold cursor-pointer ${
                            st === "APPROVED"
                              ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                              : "bg-red-500/15 text-red-300 border border-red-500/30"
                          }`}
                        >
                          {st === "APPROVED" ? "Approve" : "Reject"}
                        </button>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="rounded-2xl liquid-glass p-6 space-y-3">
              <h2 className="text-sm font-bold">Feedback Member ({initialFeedbacks.length})</h2>
              {initialFeedbacks.length === 0 ? (
                <p className="text-xs text-zinc-500 py-6 text-center">Belum ada feedback.</p>
              ) : (
                initialFeedbacks.map((f) => (
                  <div key={f.id} className="rounded-xl border border-white/10 bg-white/5 p-3.5 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white">{f.userName}</span>
                      <span className="inline-flex items-center gap-1 text-xs text-amber-400">
                        <Star className="w-3.5 h-3.5 fill-amber-400" /> {f.rating}/5
                      </span>
                    </div>
                    <p className="text-[10px] text-[#7cb3ff]">{f.category}</p>
                    <p className="text-xs text-zinc-300">{f.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {tab === "vouchers" && isOwner && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-2xl liquid-glass p-6 space-y-4">
              <h2 className="text-sm font-bold">Kode Voucher Diskon</h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch("/api/backoffice/vouchers", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ code: newVoucherCode, discountAmount: Number(newVoucherDisc) }),
                  });
                  const d = await res.json();
                  if (res.ok) {
                    setVouchers([d.voucher, ...vouchers]);
                    setNewVoucherCode("");
                  }
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  required
                  value={newVoucherCode}
                  onChange={(e) => setNewVoucherCode(e.target.value)}
                  placeholder="KODEPROMO"
                  className="flex-1 rounded-xl bg-white/5 border border-white/15 px-3 py-2 text-xs text-white uppercase outline-none"
                />
                <input
                  type="number"
                  required
                  value={newVoucherDisc}
                  onChange={(e) => setNewVoucherDisc(e.target.value)}
                  placeholder="10000"
                  className="w-28 rounded-xl bg-white/5 border border-white/15 px-3 py-2 text-xs text-white outline-none"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913] font-bold text-xs px-4 py-2 cursor-pointer"
                >
                  Buat
                </button>
              </form>

              <div className="space-y-2">
                {vouchers.map((v) => (
                  <div key={v.id} className="flex items-center justify-between rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-xs">
                    <div>
                      <span className="font-mono font-bold text-[#7cb3ff]">{v.code}</span>
                      <span className="text-zinc-400 ml-2">- Rp {v.discountAmount.toLocaleString("id-ID")}</span>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/backoffice/vouchers?id=${v.id}`, { method: "DELETE" });
                        setVouchers(vouchers.filter((x) => x.id !== v.id));
                      }}
                      className="text-zinc-400 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl liquid-glass p-6 space-y-4">
              <h2 className="text-sm font-bold">Generate Redeem Code</h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch("/api/backoffice/vouchers", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ kind: "REDEEM", code: newRedeemCode, packageId: newRedeemPkgId }),
                  });
                  const d = await res.json();
                  if (res.ok) {
                    setRedeemCodes([{ id: d.redeemCode.id, code: d.redeemCode.code, packageName: d.redeemCode.package.name, isUsed: false }, ...redeemCodes]);
                    setNewRedeemCode("");
                  }
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  required
                  value={newRedeemCode}
                  onChange={(e) => setNewRedeemCode(e.target.value)}
                  placeholder="BUNGKUS-NEW-2026"
                  className="flex-1 rounded-xl bg-white/5 border border-white/15 px-3 py-2 text-xs text-white uppercase outline-none"
                />
                <select
                  value={newRedeemPkgId}
                  onChange={(e) => setNewRedeemPkgId(e.target.value)}
                  className="rounded-xl bg-[#060913] border border-white/15 px-2.5 py-2 text-xs text-white outline-none"
                >
                  {packages.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913] font-bold text-xs px-4 py-2 cursor-pointer"
                >
                  Buat
                </button>
              </form>

              <div className="space-y-2 max-h-[260px] overflow-y-auto pr-1">
                {redeemCodes.map((c) => (
                  <div key={c.id} className="flex items-center justify-between rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 text-xs">
                    <div>
                      <span className="font-mono font-bold text-white">{c.code}</span>
                      <span className="text-zinc-400 ml-2">({c.packageName})</span>
                    </div>
                    <span className={`text-[10px] font-bold ${c.isUsed ? "text-zinc-500" : "text-emerald-400"}`}>
                      {c.isUsed ? "Terpakai" : "Tersedia"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === "members" && isOwner && (
          <div className="rounded-2xl liquid-glass p-6">
            <h2 className="text-sm font-bold mb-4">Daftar Member &amp; Langganan ({members.length})</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-zinc-400">
                    <th className="py-2.5 pr-4">Nama</th>
                    <th className="py-2.5 pr-4">Email</th>
                    <th className="py-2.5 pr-4">WhatsApp</th>
                    <th className="py-2.5 pr-4">Paket Aktif</th>
                    <th className="py-2.5 pr-4">Berlaku Hingga</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {members.map((m) => (
                    <tr key={m.id}>
                      <td className="py-3 pr-4 font-semibold text-white">{m.name}</td>
                      <td className="py-3 pr-4 text-zinc-300">{m.email}</td>
                      <td className="py-3 pr-4 text-zinc-400">{m.whatsapp}</td>
                      <td className="py-3 pr-4">
                        {m.activePackage ? (
                          <span className="text-[#7cb3ff] font-semibold">
                            {m.activePackage} ({m.accountType === "PRIVATE" ? "Pribadi" : "Bersama"})
                          </span>
                        ) : (
                          <span className="text-zinc-500">Belum aktif</span>
                        )}
                      </td>
                      <td className="py-3 pr-4 text-zinc-400">
                        {m.endDate ? new Date(m.endDate).toLocaleDateString("id-ID") : "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "accounts" && <AdminClient initialAccounts={initialAccounts} />}

        {tab === "livechat" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-[420px]">
            <div className="lg:col-span-4 rounded-2xl liquid-glass p-4 space-y-2">
              <h2 className="text-sm font-bold mb-3">Sesi Chat Masuk</h2>
              {Array.from(new Set(chatMessages.map((m) => m.sessionId))).length === 0 ? (
                <p className="text-xs text-zinc-500 py-8 text-center">Belum ada chat masuk.</p>
              ) : (
                Array.from(new Set(chatMessages.map((m) => m.sessionId))).map((sid) => {
                  const last = chatMessages.filter((m) => m.sessionId === sid).slice(-1)[0];
                  return (
                    <button
                      key={sid}
                      type="button"
                      onClick={() => setActiveChatSid(sid)}
                      className={`w-full text-left rounded-xl border p-3 transition cursor-pointer ${
                        activeChatSid === sid
                          ? "border-blue-500 bg-blue-500/10"
                          : "border-white/10 bg-white/5 hover:bg-white/10"
                      }`}
                    >
                      <p className="text-xs font-bold text-white">{last?.senderName || sid}</p>
                      <p className="text-[11px] text-zinc-400 truncate mt-0.5">{last?.text}</p>
                    </button>
                  );
                })
              )}
            </div>

            <div className="lg:col-span-8 rounded-2xl liquid-glass p-5 flex flex-col justify-between">
              <div className="space-y-2.5 max-h-[320px] overflow-y-auto pr-1">
                {chatMessages
                  .filter((m) => m.sessionId === activeChatSid)
                  .map((m) => (
                    <div
                      key={m.id}
                      className={`flex ${m.sender === "admin" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[75%] rounded-2xl px-3.5 py-2 text-xs ${
                          m.sender === "admin"
                            ? "bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913] font-medium"
                            : "bg-white/10 border border-white/10 text-zinc-200"
                        }`}
                      >
                        <p>{m.text}</p>
                      </div>
                    </div>
                  ))}
              </div>

              {activeChatSid && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!adminReply.trim()) return;
                    const res = await fetch("/api/chat", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        sessionId: activeChatSid,
                        sender: "admin",
                        text: adminReply,
                      }),
                    });
                    const d = await res.json();
                    if (res.ok) {
                      setChatMessages((prev) => [...prev, d.message]);
                      setAdminReply("");
                    }
                  }}
                  className="mt-4 flex gap-2 pt-3 border-t border-white/10"
                >
                  <input
                    type="text"
                    value={adminReply}
                    onChange={(e) => setAdminReply(e.target.value)}
                    placeholder="Balas pesan user..."
                    className="flex-1 rounded-xl bg-white/5 border border-white/15 px-3.5 py-2 text-xs text-white outline-none focus:border-[#7cb3ff]"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913] font-bold text-xs px-5 py-2 cursor-pointer"
                  >
                    Kirim
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {tab === "botfaq" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-2xl liquid-glass p-6 space-y-4 h-fit">
              <h2 className="text-sm font-bold">Tambah / Update Topik Chatbot</h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await fetch("/api/bot-faqs", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ topic: botTopic, reply: botReply }),
                  });
                  const d = await res.json();
                  if (res.ok) {
                    setBotFaqs((prev) => {
                      const exists = prev.some((x) => x.id === d.faq.id);
                      return exists ? prev.map((x) => (x.id === d.faq.id ? d.faq : x)) : [...prev, d.faq];
                    });
                    setBotTopic("");
                    setBotReply("");
                  }
                }}
                className="space-y-3"
              >
                <input
                  type="text"
                  required
                  value={botTopic}
                  onChange={(e) => setBotTopic(e.target.value)}
                  placeholder="Nama Topik (misal: Cara Bayar)"
                  className="w-full rounded-xl bg-white/5 border border-white/15 px-3.5 py-2 text-xs text-white outline-none focus:border-[#7cb3ff]"
                />
                <textarea
                  required
                  rows={3}
                  value={botReply}
                  onChange={(e) => setBotReply(e.target.value)}
                  placeholder="Jawaban otomatis bot..."
                  className="w-full rounded-xl bg-white/5 border border-white/15 px-3.5 py-2 text-xs text-white outline-none focus:border-[#7cb3ff]"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913] font-bold text-xs px-5 py-2 cursor-pointer"
                >
                  Simpan Topik Bot
                </button>
              </form>
            </div>

            <div className="rounded-2xl liquid-glass p-6 space-y-3">
              <h2 className="text-sm font-bold">Daftar Topik Chatbot ({botFaqs.length})</h2>
              {botFaqs.map((f) => (
                <div key={f.id} className="rounded-xl border border-white/10 bg-white/5 p-3.5 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-[#7cb3ff]">{f.topic}</p>
                    <p className="text-[11px] text-zinc-300 mt-1">{f.reply}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await fetch(`/api/bot-faqs?id=${f.id}`, { method: "DELETE" });
                      setBotFaqs(botFaqs.filter((x) => x.id !== f.id));
                    }}
                    className="text-zinc-400 hover:text-red-400 cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === "announcements" && (
          <div className="max-w-xl rounded-2xl liquid-glass p-6 space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#7cb3ff]" />
              <h2 className="text-sm font-bold">Posting Informasi / Pengumuman Baru</h2>
            </div>
            {annMsg && (
              <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/30 px-3 py-2 text-xs text-emerald-400">
                {annMsg}
              </div>
            )}
            <form onSubmit={handlePostAnnouncement} className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-semibold text-zinc-300 mb-1">
                  Judul Pengumuman
                </label>
                <input
                  type="text"
                  required
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  placeholder="Contoh: Promo Akhir Tahun Diskon 20%"
                  className="w-full rounded-xl bg-white/5 border border-white/15 px-3.5 py-2 text-xs text-white outline-none focus:border-[#7cb3ff]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-zinc-300 mb-1">
                  Kategori
                </label>
                <div className="flex gap-2">
                  {["INFO", "PROMO", "NEW_SERVICE", "WARNING"].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setAnnType(t)}
                      className={`rounded-lg border px-3 py-1.5 text-[11px] font-semibold cursor-pointer ${
                        annType === t
                          ? "border-blue-500 bg-blue-500/15 text-white"
                          : "border-white/15 bg-white/5 text-zinc-400"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-zinc-300 mb-1">
                  Isi Pengumuman
                </label>
                <textarea
                  required
                  rows={4}
                  value={annContent}
                  onChange={(e) => setAnnContent(e.target.value)}
                  placeholder="Tulis detail informasi untuk member..."
                  className="w-full rounded-xl bg-white/5 border border-white/15 px-3.5 py-2 text-xs text-white outline-none focus:border-[#7cb3ff]"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913] font-bold text-xs px-6 py-2.5 hover:opacity-90 transition cursor-pointer"
              >
                Posting Pengumuman
              </button>
            </form>
          </div>
        )}

        {/* Pengaturan QRIS Statis */}
        {tab === "qris" && (
          <div className="rounded-2xl liquid-glass p-6 space-y-4">
          <div>
            <h2 className="text-sm font-bold text-white">Pengaturan QRIS Statis (GoPay Merchant)</h2>
            <p className="text-xs text-zinc-400 mt-1">
              Upload gambar QRIS atau masukkan URL gambar QRIS yang akan ditampilkan ke customer saat checkout.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 items-start">
            <div className="flex-1 w-full space-y-3">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    if (typeof reader.result === "string") setQrisImage(reader.result);
                  };
                  reader.readAsDataURL(file);
                }}
                className="block w-full text-xs text-zinc-300 file:mr-3 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white hover:file:bg-white/15 cursor-pointer"
              />
              <input
                type="text"
                value={qrisImage}
                onChange={(e) => setQrisImage(e.target.value)}
                placeholder="Atau tempel URL gambar QRIS..."
                className="w-full rounded-xl bg-white/5 border border-white/15 px-3.5 py-2 text-xs text-white outline-none focus:border-[#7cb3ff]"
              />
              <button
                type="button"
                disabled={qrisSaving || !qrisImage.trim()}
                onClick={async () => {
                  setQrisSaving(true);
                  try {
                    const res = await fetch("/api/backoffice/qris", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ qrisImage }),
                    });
                    if (res.ok) {
                      alert("Gambar QRIS berhasil disimpan!");
                    } else {
                      alert("Gagal menyimpan gambar QRIS.");
                    }
                  } finally {
                    setQrisSaving(false);
                  }
                }}
                className="rounded-xl bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913] font-bold text-xs px-5 py-2 hover:opacity-90 transition cursor-pointer disabled:opacity-50"
              >
                {qrisSaving ? "Menyimpan..." : "Simpan QRIS"}
              </button>
            </div>
            {qrisImage && (
              <div className="rounded-xl bg-white p-2.5 shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={qrisImage} alt="Preview QRIS" className="w-28 h-28 object-contain" />
              </div>
            )}
          </div>
          </div>
        )}
      </div>
    </div>
  );
}
