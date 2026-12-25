import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";

export default async function ResellerPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  return (
    <div className="min-h-screen bg-[#09090b] text-white flex items-center justify-center px-4">
      <div className="max-w-lg w-full text-center space-y-6">
        <div className="mx-auto rounded-2xl border border-blue-500/30 bg-gradient-to-br from-blue-900/40 via-[#121216] to-sky-900/30 p-8 shadow-2xl">
          <p className="text-xs font-extrabold tracking-widest text-sky-400 mb-2">
            BUNGKUSIN
          </p>
          <h2 className="text-4xl font-black tracking-tight bg-gradient-to-r from-sky-300 to-blue-300 bg-clip-text text-transparent">
            RESELLER
          </h2>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
            {[
              { name: "EDUCATION", color: "from-emerald-800/60 to-zinc-900" },
              { name: "PREMIUM", color: "from-sky-800/60 to-zinc-900" },
              { name: "EXCLUSIVE", color: "from-amber-800/60 to-zinc-900" },
            ].map((card) => (
              <div
                key={card.name}
                className={`rounded-xl border border-white/10 bg-gradient-to-b ${card.color} p-3`}
              >
                <p className="text-[10px] font-extrabold text-white">{card.name}</p>
                <p className="text-[9px] text-zinc-300 mt-0.5">E-GIFT CARD</p>
                <div className="mt-3 rounded bg-white/90 text-zinc-900 text-[9px] font-mono font-bold text-center py-1">
                  XXX-XXX-XXX
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-bold">Selamat Datang Di Bungkusin Reseller</h1>
          <p className="text-xs text-zinc-400 max-w-md mx-auto leading-relaxed">
            Selamat datang Mitra Eksklusif. Raih untung dari selisih harga termurah,
            jualan bebas ribet, bisa cuan dari mana saja.
          </p>
        </div>

        <div className="flex items-center justify-center gap-3">
          <Link
            href="/dashboard"
            className="rounded-xl border border-zinc-700 bg-white/5 backdrop-blur-md px-8 py-2.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-800 transition"
          >
            Kembali
          </Link>
          <Link
            href="/subscription"
            className="rounded-xl bg-gradient-to-r from-blue-500 to-sky-500 px-8 py-2.5 text-xs font-bold text-white hover:opacity-90 transition"
          >
            Masuk Reseller
          </Link>
        </div>
      </div>
    </div>
  );
}
