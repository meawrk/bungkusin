"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AppIcon from "@/components/AppIcon";
import FloatingNav from "@/components/FloatingNav";
import ThemeToggle from "@/components/ThemeToggle";
import Reveal from "@/components/Reveal";
import {
  Sparkles,
  Check,
  X,
  ChevronDown,
  ShieldCheck,
  Laptop,
  MessageCircle,
} from "lucide-react";

const PACKAGES = [
  {
    slug: "education",
    name: "EDUCATION",
    tagline: "Paket paling oke untuk Smart People",
    originalPrice: "Rp60.000",
    price: "Rp 39.900",
    privatePrice: "Rp 79.900",
    color: "text-emerald-400",
    features: [
      { text: "Akses ke Aplikasi Edukasi & AI (ChatGPT, Canva)", ok: true },
      { text: "Akses via Ekstensi Browser", ok: true },
      { text: "Tidak termasuk layanan streaming hiburan", ok: false },
    ],
  },
  {
    slug: "premium",
    name: "PREMIUM",
    tagline: "Paket pilihan para Hematers",
    originalPrice: "Rp75.000",
    price: "Rp 49.900",
    privatePrice: "Rp 99.000",
    color: "text-sky-400",
    popular: true,
    features: [
      { text: "Akses ke ChatGPT, Canva, Netflix & Viu", ok: true },
      { text: "Akses cepat via Ekstensi Browser", ok: true },
      { text: "Support Paket Bersama & Pribadi", ok: true },
    ],
  },
  {
    slug: "exclusive",
    name: "EXCLUSIVE",
    tagline: "Akses layanan lebih banyak, lebih GG, ga gampang limit",
    originalPrice: "Rp150.000",
    price: "Rp 98.000",
    privatePrice: "Rp 179.000",
    color: "text-amber-400",
    features: [
      { text: "Semua aplikasi di Paket Premium", ok: true },
      { text: "Termasuk Vidio (Nonton Bola & Disney+)", ok: true },
      { text: "Akses cepat via Ekstensi Browser", ok: true },
    ],
  },
];

const APP_TABS: Record<string, string[]> = {
  PREMIUM: ["ChatGPT", "Canva", "Netflix", "Viu"],
  EXCLUSIVE: ["ChatGPT", "Canva", "Netflix", "Viu", "Vidio"],
  PLATINUM: ["ChatGPT", "Canva", "Netflix", "Viu", "Vidio"],
  EDUCATION: ["ChatGPT", "Canva"],
};

const FAQS = [
  {
    q: "Bagaimana cara aksesnya?",
    a: "Setelah berlangganan, Anda cukup mengunduh Ekstensi Browser atau Aplikasi Desktop/Mobile Bungkusin dari Dashboard, lalu login dengan akun Anda untuk akses 1x klik.",
  },
  {
    q: "Apakah ini legal dan aman?",
    a: "Ya, seluruh akses dikelola melalui sistem portal resmi kami tanpa meminta password pribadi Anda di layanan pihak ketiga.",
  },
  {
    q: "Apakah bisa diakses di Android / iOS / Mac / Windows?",
    a: "Bisa! Paket Premium, Exclusive, dan Platinum mendukung Ekstensi Browser (Windows/Mac) serta Mobile App (Android/iOS).",
  },
  {
    q: "Apakah ada diskon atau kode voucher?",
    a: "Anda bisa menggunakan kode voucher seperti HEMAT10K atau BUNGKUSIN saat checkout untuk mendapatkan potongan harga langsung.",
  },
];

export default function LandingPage() {
  const [activeTab, setActiveTab] = useState("PREMIUM");
  const [accountType, setAccountType] = useState<"SHARED" | "PRIVATE">("SHARED");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [scrolled, setScrolled] = useState(false);
  const [appTabs, setAppTabs] = useState<Record<string, string[]>>(APP_TABS);
  const [pricingPackages, setPricingPackages] = useState(PACKAGES);

  useEffect(() => {
    fetch("/api/packages")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.packages) && d.packages.length > 0) {
          const nextTabs: Record<string, string[]> = {};
          for (const p of d.packages) {
            try {
              nextTabs[p.name] = JSON.parse(p.apps);
            } catch {
              nextTabs[p.name] = [];
            }
          }
          setAppTabs(nextTabs);
          const colorMap: Record<string, string> = {
            education: "text-emerald-400",
            premium: "text-blue-400",
            exclusive: "text-amber-400",
            platinum: "text-blue-300",
          };
          setPricingPackages(
            d.packages.map((p: { slug: string; name: string; tagline: string; originalPrice: number; price: number; privatePrice: number; features: string }) => {
              let parsedFeatures: string[] = [];
              try {
                parsedFeatures = JSON.parse(p.features);
              } catch {
                parsedFeatures = [];
              }
              return {
                slug: p.slug,
                name: p.name,
                color: colorMap[p.slug] || "text-blue-400",
                tagline: p.tagline,
                originalPrice: `Rp${Number(p.originalPrice).toLocaleString("id-ID")}`,
                price: `Rp ${Number(p.price).toLocaleString("id-ID")}`,
                privatePrice: `Rp ${Number(p.privatePrice || p.price).toLocaleString("id-ID")}`,
                popular: p.slug === "premium",
                features: parsedFeatures.map((text: string) => ({ text, ok: true })),
              };
            })
          );
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="min-h-screen bg-[#060913] text-white selection:bg-blue-500/30 relative overflow-x-clip">
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-[380px] sm:w-[700px] lg:w-[900px] h-[360px] sm:h-[520px] rounded-full bg-blue-500/20 blur-[110px] sm:blur-[150px]" />
      <div className="pointer-events-none absolute top-[22%] -left-24 sm:-left-40 w-[340px] sm:w-[600px] h-[340px] sm:h-[500px] rounded-full bg-sky-500/15 blur-[110px] sm:blur-[160px]" />
      <div className="pointer-events-none absolute top-[45%] -right-24 sm:-right-40 w-[360px] sm:w-[650px] h-[360px] sm:h-[520px] rounded-full bg-[#4f8cff]/18 blur-[110px] sm:blur-[160px]" />
      <div className="pointer-events-none absolute top-[66%] -left-24 sm:-left-32 w-[360px] sm:w-[650px] h-[360px] sm:h-[500px] rounded-full bg-blue-500/18 blur-[110px] sm:blur-[160px]" />
      <div className="pointer-events-none absolute top-[82%] -right-20 sm:-right-32 w-[340px] sm:w-[600px] h-[320px] sm:h-[460px] rounded-full bg-sky-500/15 blur-[110px] sm:blur-[150px]" />
      <div className="pointer-events-none absolute bottom-20 left-1/2 -translate-x-1/2 w-[380px] sm:w-[800px] h-[300px] sm:h-[420px] rounded-full bg-sky-500/15 blur-[110px] sm:blur-[150px]" />
      {/* Navbar (Unified Pill) */}
      <header className="sticky top-2 z-50 px-2 sm:top-4 sm:px-4">
        <div
          className={`mx-auto flex max-w-4xl items-center justify-between gap-2 rounded-full border px-3 py-2 sm:px-4 transition-all duration-300 ${
            scrolled
              ? "bg-[#060913]/75 backdrop-blur-xl border-white/15 shadow-lg shadow-black/30"
              : "bg-white/5 backdrop-blur-md border-white/10"
          }`}
        >
          <Link href="/" className="flex items-center gap-2 font-extrabold text-base tracking-tight pl-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo-bungkusin.png"
              alt="Bungkusin"
              className="w-7 h-7 rounded-lg object-contain logo-brand"
            />
            <span>Bungkusin</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1 text-xs font-medium text-slate-300">
            <a href="#fitur" className="rounded-full px-3 py-1.5 hover:bg-white/10 hover:text-white transition">Fitur</a>
            <a href="#harga" className="rounded-full px-3 py-1.5 hover:bg-white/10 hover:text-white transition">Harga</a>
            <a href="#layanan" className="rounded-full px-3 py-1.5 hover:bg-white/10 hover:text-white transition">Layanan</a>
            <a href="#faq" className="rounded-full px-3 py-1.5 hover:bg-white/10 hover:text-white transition">FAQ</a>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="rounded-full bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913] text-xs font-semibold px-2.5 sm:px-4 py-1.5 hover:opacity-90 transition"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="inline-flex rounded-full border border-white/15 bg-white/5 text-white text-xs font-medium px-2.5 sm:px-4 py-1.5 hover:bg-white/10 transition"
            >
              Daftar
            </Link>
            <ThemeToggle />
          </div>
        </div>
        {/* Mobile quick nav */}
        <nav
          className={`md:hidden mx-auto max-w-4xl mt-2 flex items-center justify-center gap-3 rounded-full border px-4 py-1.5 text-[11px] font-medium text-slate-300 transition-all duration-300 ${
            scrolled
              ? "bg-[#060913]/75 backdrop-blur-xl border-white/15 shadow-lg shadow-black/30"
              : "bg-white/5 backdrop-blur-md border-white/15"
          }`}
        >
          <a href="#fitur" className="hover:text-white transition">Fitur</a>
          <a href="#harga" className="hover:text-white transition">Harga</a>
          <a href="#layanan" className="hover:text-white transition">Layanan</a>
          <a href="#faq" className="hover:text-white transition">FAQ</a>
          <Link href="/tutorial" className="hover:text-white transition">Tutorial</Link>
        </nav>
      </header>

      {/* Previous Navbar (disimpan untuk fallback)
      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-[#060913]/60 backdrop-blur-xl border-b border-white/10 shadow-lg shadow-black/20"
            : "bg-transparent border-b border-transparent"
        }`}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
          <Link href="/" className="flex items-center gap-2 font-extrabold text-lg tracking-tight">
            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#7cb3ff] to-[#4f8cff] flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-[#060913]" />
            </span>
            <span>Bungkusin</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2 py-1 text-xs font-medium text-slate-300">
            <a href="#fitur" className="rounded-full px-3.5 py-1.5 hover:bg-white/10 hover:text-white transition">Fitur</a>
            <a href="#harga" className="rounded-full px-3.5 py-1.5 hover:bg-white/10 hover:text-white transition">Harga</a>
            <a href="#layanan" className="rounded-full px-3.5 py-1.5 hover:bg-white/10 hover:text-white transition">Layanan</a>
            <a href="#faq" className="rounded-full px-3.5 py-1.5 hover:bg-white/10 hover:text-white transition">FAQ</a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/login"
              className="rounded-full bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913] text-xs font-semibold px-5 py-2 hover:opacity-90 transition"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="rounded-full border border-white/15 bg-white/5 text-white text-xs font-medium px-5 py-2 hover:bg-white/10 transition"
            >
              Daftar
            </Link>
          </div>
        </div>
      </header>
      */}

      {/* Hero */}
      <section className="relative min-h-[calc(100vh-76px)] flex items-center justify-center px-4 py-12">
        <div className="mx-auto max-w-4xl text-center relative z-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-medium text-slate-200 mb-6">
            <span className="w-2 h-2 rounded-full bg-blue-400" />
            <span>Produktivitas Maksimal dengan 1 Klik</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight bg-gradient-to-b from-white to-slate-300 bg-clip-text text-transparent">
            Bungkusin Akses Premiummu
            <span className="block text-blue-300">
              Mulai Dari Rp 39.900
            </span>
          </h1>

          <p className="mt-5 text-sm sm:text-base text-slate-400 max-w-2xl mx-auto">
            Nikmati ChatGPT, Canva, Netflix, Viu, dan Vidio dalam satu langganan praktis
            <br />
            pilih Paket Bersama yang hemat atau Paket Pribadi untuk Privasi.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] px-7 py-3 text-sm font-semibold text-[#060913] shadow-lg shadow-blue-500/25 hover:opacity-90 transition"
            >
              Mulai Sekarang
            </Link>
            <a
              href="#harga"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-7 py-3 text-sm font-medium text-slate-200 hover:bg-white/10 transition"
            >
              Lihat Harga
            </a>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="fitur" className="min-h-screen pt-28 pb-16 flex flex-col justify-center mx-auto max-w-6xl px-4">
        <Reveal>
        <div className="text-center mb-12">
          <p className="text-[11px] font-semibold tracking-widest text-blue-400 mb-2">
            [FITUR DAN KELEBIHAN KAMI]
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold">Kenapa Harus Bungkusin?</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[
            {
              icon: Sparkles,
              title: "Aplikasi Premium Pilihan",
              desc: "AI, desain, film, drakor, hingga streaming bola dalam satu portal praktis!",
            },
            {
              icon: Laptop,
              title: "Akses via Ekstensi & Aplikasi",
              desc: "Akses super cepat dengan ekstensi Chrome atau aplikasi Bungkusin di Windows, Mac, dan Android.",
            },
            {
              icon: ShieldCheck,
              title: "Harga Paling Terjangkau",
              desc: "Mulai dari 39 ribuan/bulan, harga paling logis dan ramah di kantong.",
            },
            {
              icon: MessageCircle,
              title: "Fast Response Support",
              desc: "Ada masalah? Kami siap membantu setiap hari dengan tim support yang responsif.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-zinc-800 liquid-glass p-6 hover:border-blue-500/40 transition"
            >
              <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400 mb-4">
                <item.icon className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold mb-1.5">{item.title}</h3>
              <p className="text-sm text-zinc-400">{item.desc}</p>
            </div>
          ))}
        </div>
        </Reveal>
      </section>

      {/* Pricing */}
      <section id="harga" className="min-h-screen pt-28 pb-16 flex flex-col justify-center mx-auto max-w-6xl px-4">
        <Reveal>
        <div className="text-center mb-8">
          <p className="text-[11px] font-semibold tracking-widest text-blue-400 mb-2">
            [HARGA]
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold">Harga Paket Langganan Kami</h2>

          <div className="mt-6 inline-flex rounded-full border border-white/10 liquid-glass p-1">
            <button
              type="button"
              onClick={() => setAccountType("SHARED")}
              className={`rounded-full px-5 py-2 text-xs font-medium transition cursor-pointer ${
                accountType === "SHARED"
                  ? "bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913]"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Paket Bersama (Hemat)
            </button>
            <button
              type="button"
              onClick={() => setAccountType("PRIVATE")}
              className={`rounded-full px-5 py-2 text-xs font-medium transition cursor-pointer ${
                accountType === "PRIVATE"
                  ? "bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913]"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Paket Pribadi (Privasi)
            </button>
          </div>
          <p className="mt-2.5 text-xs text-zinc-400">
            {accountType === "SHARED"
              ? "Harga paling terjangkau. Akun digunakan bersama user lain (tanpa privasi)."
              : "Akun khusus milik Anda sendiri. Lebih mahal, namun privasi terjaga penuh."}
          </p>
        </div>

        <div className={`grid grid-cols-1 sm:grid-cols-2 ${pricingPackages.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"} gap-6`}>
          {pricingPackages.map((pkg) => (
            <div
              key={pkg.slug}
              className={`rounded-2xl border p-6 flex flex-col justify-between liquid-glass ${
                pkg.popular ? "border-blue-500/60 shadow-lg shadow-blue-500/10" : "border-zinc-800"
              }`}
            >
              <div>
                <h3 className={`text-lg font-extrabold ${pkg.color}`}>{pkg.name}</h3>
                <p className="text-xs text-zinc-400 mt-1 min-h-[32px]">{pkg.tagline}</p>

                <div className="mt-5 pb-5 border-b border-zinc-800">
                  <span className="text-xs text-zinc-500 line-through">
                    {accountType === "PRIVATE"
                      ? (() => {
                          const num = parseInt(pkg.privatePrice.replace(/\D/g, ""), 10);
                          if (!num) return pkg.originalPrice;
                          const scaled = pkg.privatePrice.includes("rb") ? Math.round(num * 1.4) : Math.round((num * 1.4) / 1000) * 1000;
                          return pkg.privatePrice.includes("rb") ? `Rp ${scaled}rb` : `Rp${scaled.toLocaleString("id-ID")}`;
                        })()
                      : pkg.originalPrice}
                  </span>
                  <div className="flex items-baseline gap-1 mt-0.5">
                    <span className="text-3xl font-extrabold">
                      {accountType === "PRIVATE" ? pkg.privatePrice : pkg.price}
                    </span>
                    <span className="text-xs text-zinc-400">/bulan</span>
                  </div>
                </div>

                <ul className="mt-5 space-y-3 text-xs text-zinc-300">
                  {pkg.features.map((f) => (
                    <li key={f.text} className="flex items-start gap-2.5">
                      {f.ok ? (
                        <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <X className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                      )}
                      <span>{f.text}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8">
                <Link
                  href="/subscription"
                  className="block w-full text-center rounded-xl bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913] font-bold text-xs py-3 hover:opacity-90 transition"
                >
                  Mulai Berlangganan
                </Link>
              </div>
            </div>
          ))}
        </div>
        </Reveal>
      </section>

      {/* Apps Showcase */}
      <section id="layanan" className="min-h-screen pt-28 pb-16 flex flex-col justify-center mx-auto max-w-5xl px-4">
        <Reveal>
        <div className="text-center mb-8">
          <p className="text-[11px] font-semibold tracking-widest text-blue-400 mb-2">
            [LAYANAN KAMI]
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold">Apa Yang Akan Anda Dapatkan</h2>
        </div>

        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {Object.keys(appTabs).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-lg text-xs font-bold tracking-wider transition cursor-pointer ${
                activeTab === tab
                  ? "bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913] shadow-md shadow-blue-500/20"
                  : "bg-white/5 backdrop-blur-md text-zinc-300 hover:text-white hover:bg-white/10 border border-white/15"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap justify-center gap-3 max-w-4xl mx-auto w-full">
          {(appTabs[activeTab] || []).map((app) => (
            <div
              key={app}
              className="w-36 sm:w-40 rounded-xl border border-zinc-800 liquid-glass p-4 flex flex-col items-center text-center hover:border-blue-500/40 transition"
            >
              <div className="mb-2.5">
                <AppIcon name={app} size="md" />
              </div>
              <p className="text-xs font-medium text-zinc-200 truncate w-full">{app}</p>
            </div>
          ))}
        </div>
        </Reveal>
      </section>

      {/* Testimoni */}
      <section id="testimoni" className="py-20 mx-auto max-w-6xl px-4">
        <Reveal>
          <div className="text-center mb-10">
            <p className="text-[11px] font-semibold tracking-widest text-blue-400 mb-2">
              [TESTIMONI]
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold">Apa Kata Mereka Tentang Bungkusin</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                name: "Rizky P.",
                role: "Paket Education • 2 bulan lalu",
                rating: 5,
                quote: "Awalnya agak ragu, ternyata beneran tinggal klik ekstensi langsung kebuka ChatGPT Plus-nya. Kepake banget buat ngebut revisi skripsi kemarin.",
              },
              {
                name: "Dina K.",
                role: "Paket Premium • Bulan lalu",
                rating: 5,
                quote: "Lumayan banget ngirit buat Canva Pro sama Netflix. Sempet bingung cara install ekstensinya di Chrome, tapi dibantu adminnya cepet sih.",
              },
              {
                name: "Bagas S.",
                role: "Paket Exclusive • 3 minggu lalu",
                rating: 4,
                quote: "Simpel, bayar QRIS terus langsung aktif. Dipakai buat kerja harian sejauh ini aman.",
              },
            ].map((item) => (
              <div
                key={item.name}
                className="rounded-2xl border border-white/10 liquid-glass p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-1 text-amber-400 text-xs">
                    <span>{"★".repeat(item.rating)}</span>
                    <span className="text-zinc-600">{"★".repeat(5 - item.rating)}</span>
                  </div>
                  <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>
                <div className="pt-3 border-t border-white/10 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#7cb3ff]/20 to-[#4f8cff]/20 border border-[#7cb3ff]/30 flex items-center justify-center text-xs font-bold text-[#7cb3ff] shrink-0">
                    {item.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">{item.name}</p>
                    <p className="text-[11px] text-zinc-400 mt-0.5 truncate">{item.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* FAQ */}
      <section id="faq" className="min-h-screen pt-28 pb-16 flex flex-col justify-center mx-auto max-w-3xl px-4">
        <Reveal>
        <div className="text-center mb-10">
          <p className="text-[11px] font-semibold tracking-widest text-blue-400 mb-2">
            [FAQ]
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold">Pertanyaan Yang Sering Ditanyakan</h2>
        </div>

        <div className="space-y-3">
          {FAQS.map((item, idx) => (
            <div
              key={item.q}
              className="rounded-xl border border-zinc-800 liquid-glass overflow-hidden"
            >
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full flex items-center justify-between px-5 py-4 text-left text-sm font-semibold hover:bg-white/10 transition cursor-pointer"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-zinc-400 transition-transform ${
                    openFaq === idx ? "rotate-180" : ""
                  }`}
                />
              </button>
              {openFaq === idx && (
                <div className="px-5 pb-4 text-xs text-zinc-400 leading-relaxed">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
        </Reveal>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 pt-14 pb-10 px-4">
        <div className="mx-auto max-w-6xl space-y-12">
          {/* CTA Banner */}
          <div className="rounded-2xl liquid-glass p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div>
              <h3 className="text-xl sm:text-2xl font-bold">
                Bungkusin Aplikasi Favoritmu Sekarang
              </h3>
              <p className="text-xs text-zinc-400 mt-1">
                Mulai langganan praktis tanpa ribet, pilih Paket Bersama atau Pribadi sesuai kebutuhanmu.
              </p>
            </div>
            <Link
              href="/register"
              className="rounded-full bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913] font-semibold text-xs px-6 py-3 hover:opacity-90 transition shrink-0"
            >
              Daftar dan Berlangganan
            </Link>
          </div>

          {/* Multi-column Links */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-xs">
            <div className="space-y-3">
              <div className="flex items-center gap-2 font-bold text-base text-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/logo-bungkusin.png"
                  alt="Bungkusin"
                  className="w-6 h-6 rounded-lg object-contain logo-brand"
                />
                <span>Bungkusin</span>
              </div>
              <p className="text-zinc-400 leading-relaxed">
                Bungkusin Akses Premiummu
                <br />
                hanya dengan 1x klik.
              </p>
            </div>

            <div className="space-y-2.5">
              <p className="font-semibold text-white">Tentang Kami</p>
              <ul className="space-y-2 text-zinc-400">
                <li><a href="#fitur" className="hover:text-white transition">Fitur</a></li>
                <li><a href="#harga" className="hover:text-white transition">Harga</a></li>
                <li><a href="#layanan" className="hover:text-white transition">Layanan</a></li>
                <li><a href="#faq" className="hover:text-white transition">FAQ</a></li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="font-semibold text-white">Akses Cepat</p>
              <ul className="space-y-2 text-zinc-400">
                <li><Link href="/login" className="hover:text-white transition">Masuk</Link></li>
                <li><Link href="/register" className="hover:text-white transition">Daftar Akun</Link></li>
                <li><Link href="/dashboard" className="hover:text-white transition">Dashboard Member</Link></li>
                <li><Link href="/tutorial" className="hover:text-white transition">Panduan &amp; Tutorial</Link></li>
              </ul>
            </div>

            <div className="space-y-2.5">
              <p className="font-semibold text-white">Jadwal Layanan Bantuan</p>
              <div className="space-y-1.5 text-zinc-400">
                <p><strong className="text-zinc-200">Senin - Sabtu:</strong> 09.00 - 22.00 WIB</p>
                <p><strong className="text-zinc-200">Minggu:</strong> 10.00 - 20.00 WIB</p>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-zinc-500">
            <p>© 2026 Bungkusin. All rights reserved.</p>
            <div className="flex items-center gap-4">
              <Link href="/terms" className="hover:text-white transition">
                Syarat &amp; Ketentuan
              </Link>
              <span>•</span>
              <p>Dibuat untuk produktivitas maksimal.</p>
            </div>
          </div>
        </div>
      </footer>

      <FloatingNav homeHref="/" />
    </div>
  );
}
