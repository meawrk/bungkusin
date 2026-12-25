import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Check, Sparkles } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed";
import DashboardShell from "@/components/DashboardShell";
import AppIcon from "@/components/AppIcon";

export default async function PackageDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await ensureSeeded();
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { slug } = await params;
  const pkg = await prisma.package.findUnique({ where: { slug } });
  if (!pkg) notFound();

  const features: string[] = JSON.parse(pkg.features);
  const apps: string[] = JSON.parse(pkg.apps);

  return (
    <DashboardShell userName={user.name}>
      <div className="rounded-2xl border border-zinc-800/80 liquid-glass p-4 sm:p-6 space-y-6">
        <Link
          href="/subscription"
          className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-400 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Pilih Paket
        </Link>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-zinc-800">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="w-5 h-5 text-blue-400" />
              <h1 className="text-2xl font-extrabold">{pkg.name} PACKAGE</h1>
            </div>
            <p className="text-xs text-zinc-400">{pkg.tagline}</p>
          </div>
          <div className="text-left md:text-right">
            <p className="text-xs text-zinc-500 line-through">
              Rp {pkg.originalPrice.toLocaleString("id-ID")}
            </p>
            <p className="text-3xl font-extrabold text-white">
              Rp {pkg.price.toLocaleString("id-ID")}
              <span className="text-xs font-normal text-zinc-400"> /bulan</span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h2 className="text-xs font-bold text-zinc-300 mb-3">
              KEUNTUNGAN PAKET
            </h2>
            <ul className="space-y-2.5 text-xs text-zinc-300">
              {features.map((f) => (
                <li key={f} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-xs font-bold text-zinc-300 mb-3">
              LAYANAN & APLIKASI TERMASUK
            </h2>
            <div className="flex flex-wrap gap-2">
              {apps.map((app) => (
                <span
                  key={app}
                  className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-white/5 backdrop-blur-md px-3 py-1.5 text-xs font-medium text-zinc-200"
                >
                  <AppIcon name={app} size="sm" />
                  <span>{app}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-zinc-800 flex justify-end">
          <Link
            href={`/subscription?paket=${pkg.slug}`}
            className="rounded-xl bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913] font-bold text-xs px-6 py-3 hover:opacity-90 transition"
          >
            Pilih & Lanjutkan Pembayaran
          </Link>
        </div>
      </div>
    </DashboardShell>
  );
}
