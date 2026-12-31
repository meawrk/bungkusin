"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  LayoutGrid,
  BookOpen,
  Calendar,
  PlusSquare,
  MessageSquare,
  Activity,
  UserCog,
  Wallet,
  LogOut,
  Globe,
  MessageCircle,
  X,
  Menu,
  Info,
  ShieldCheck,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import FloatingNav from "./FloatingNav";
import ThemeToggle from "./ThemeToggle";

interface DashboardShellProps {
  userName: string;
  children: React.ReactNode;
}

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutGrid },
  { href: "/tutorial", label: "Tutorial", icon: BookOpen },
  { href: "/buy-history", label: "Pembelian Saya", icon: Calendar },
  { href: "/request-app", label: "Request App", icon: PlusSquare },
  { href: "/feedback", label: "Feedback", icon: MessageSquare },
  { href: "/log-activity", label: "Log Aktivitas", icon: Activity },
  { href: "/settings", label: "Pengaturan Akun", icon: UserCog },
  // { href: "/reseller", label: "Reseller", icon: Wallet },
  { href: "/information", label: "Informasi", icon: Info },
];

export default function DashboardShell({ userName, children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [supportOpen, setSupportOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem("bungkusin_sidebar_open");
    if (saved === "false") setDesktopSidebarOpen(false);
  }, []);

  function toggleDesktopSidebar() {
    setDesktopSidebarOpen((prev) => {
      const next = !prev;
      localStorage.setItem("bungkusin_sidebar_open", String(next));
      return next;
    });
  }
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen overflow-x-clip bg-[#060913] text-white relative">
      {/* Top cobalt blue glow */}
      <div className="pointer-events-none fixed top-0 left-1/2 -translate-x-1/2 w-[360px] sm:w-[640px] lg:w-[900px] h-[180px] sm:h-[260px] rounded-full bg-blue-500/20 blur-[90px] sm:blur-[140px]" />

      {/* Mobile-only topbar */}
      <div className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-white/10">
        <Link href="/dashboard" className="flex items-center gap-2 font-extrabold text-base">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo-bungkusin.png"
            alt="Bungkusin"
            className="w-7 h-7 rounded-lg object-contain logo-brand"
          />
          <span>Bungkusin</span>
        </Link>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-1.5 rounded-lg border border-white/15 bg-white/5 text-zinc-300"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      <div className="mx-auto max-w-[1400px] px-3 py-4 sm:px-6 sm:py-6 flex flex-col lg:flex-row gap-4 sm:gap-6 relative z-10">
        {/* Sidebar */}
        <aside
          className={`${
            mobileMenuOpen ? "block" : "hidden"
          } lg:block w-full ${
            desktopSidebarOpen ? "lg:w-64" : "lg:w-[72px]"
          } shrink-0 rounded-2xl border border-white/10 liquid-glass p-4 h-fit`}
        >
          {/* Brand & User Info (moved from topbar) */}
          <div className="pb-4 mb-4 border-b border-white/10 space-y-3">
            <div className={`flex items-center ${desktopSidebarOpen ? "justify-between" : "justify-center"} gap-2`}>
              {desktopSidebarOpen && (
                <Link href="/dashboard" className="flex items-center gap-2 font-extrabold text-lg">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/logo-bungkusin.png"
                    alt="Bungkusin"
                    className="w-7 h-7 rounded-lg object-contain logo-brand shrink-0"
                  />
                  <span>Bungkusin</span>
                </Link>
              )}
              <button
                type="button"
                onClick={toggleDesktopSidebar}
                title={desktopSidebarOpen ? "Sembunyikan Sidebar" : "Tampilkan Sidebar"}
                className="hidden lg:inline-flex p-1.5 rounded-lg border border-white/10 bg-white/5 text-zinc-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                {desktopSidebarOpen ? (
                  <PanelLeftClose className="w-4 h-4" />
                ) : (
                  <PanelLeftOpen className="w-4 h-4 text-[#7cb3ff]" />
                )}
              </button>
            </div>

            {desktopSidebarOpen && (
              <div className="flex items-center justify-between gap-2 rounded-xl bg-white/5 border border-white/10 px-3 py-2">
                <span className="text-xs font-semibold text-white truncate block">
                  {userName}
                </span>
                <ThemeToggle />
              </div>
            )}
          </div>
          <Link
            href="/subscription"
            title="Langganan"
            className={`flex items-center justify-center w-full text-center rounded-full bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] py-2.5 text-xs font-extrabold tracking-wider text-[#060913] shadow-lg shadow-blue-500/20 hover:opacity-90 transition mb-5 ${
              desktopSidebarOpen ? "" : "px-0"
            }`}
          >
            {desktopSidebarOpen ? "Langganan" : <Wallet className="w-4 h-4" />}
          </Link>

          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                // Backup sidebar item style: active ? "bg-zinc-800/90 text-white font-semibold" : "text-zinc-400 hover:text-white hover:bg-zinc-900"
                <Link
                  key={item.href}
                  href={item.href}
                  title={item.label}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center ${
                    desktopSidebarOpen ? "gap-3 px-3.5" : "justify-center px-2"
                  } rounded-xl py-2.5 text-xs font-medium transition-all duration-200 border ${
                    active
                      ? "border-blue-500 bg-blue-500/10 text-white"
                      : "border-transparent text-zinc-400 hover:text-white hover:bg-white/5 hover:border-white/10 hover:backdrop-blur-md"
                  }`}
                >
                  <item.icon className="w-4 h-4 shrink-0" />
                  {desktopSidebarOpen && <span>{item.label}</span>}
                </Link>
              );
            })}

            <button
              onClick={() => setLogoutOpen(true)}
              title="Keluar"
              className={`w-full flex items-center ${
                desktopSidebarOpen ? "gap-3 px-3.5" : "justify-center px-2"
              } rounded-xl py-2.5 text-xs font-medium text-zinc-400 border border-transparent hover:text-red-500 hover:bg-red-500/10 hover:border-red-500/20 transition mt-4 cursor-pointer`}
            >
              <LogOut className="w-4 h-4 shrink-0" />
              {desktopSidebarOpen && <span>Keluar</span>}
            </button>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="w-full flex-1 min-w-0">{children}</main>
      </div>

      {/* Floating Action Bar (Home, Info, Chat / Layanan Bantuan) */}
      <FloatingNav homeHref="/" />

      {/* Logout Confirmation Modal */}
      {logoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm px-4">
          <div
            className="w-full rounded-2xl bg-[#060913] border border-white/15 shadow-2xl p-6 space-y-4"
            style={{ maxWidth: "380px" }}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Konfirmasi Keluar</h3>
              <button
                onClick={() => setLogoutOpen(false)}
                className="text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-zinc-400">
              Apakah Anda yakin ingin keluar dari akun <span className="text-white font-semibold">{userName}</span>?
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setLogoutOpen(false)}
                className="rounded-xl bg-white/5 backdrop-blur-md border border-white/15 px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-white/10 transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-xl bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913] px-4 py-2 text-xs font-bold hover:opacity-90 transition cursor-pointer"
              >
                Ya, Keluar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
