import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import DashboardShell from "@/components/DashboardShell";
import { PlayCircle, Globe, ArrowLeft } from "lucide-react";

const GUIDES = [
  {
    icon: Globe,
    title: "Instalasi Ekstensi Chrome / Edge",
    steps: [
      "Unduh file ekstensi Bungkusin v4.0.0 dari halaman Dashboard.",
      "Ekstrak file ZIP ke folder yang mudah diingat.",
      "Buka chrome://extensions dan aktifkan Developer Mode.",
      "Klik Load Unpacked dan pilih folder hasil ekstrak.",
    ],
  },
];

export default async function TutorialPage() {
  const user = await getCurrentUser();

  const content = (
      <div className="rounded-2xl border border-zinc-800/80 liquid-glass p-4 sm:p-6 space-y-6">
        <div className="flex items-center gap-2.5 pb-4 border-b border-zinc-800">
          <PlayCircle className="w-5 h-5 text-blue-400" />
          <h1 className="text-base font-bold">
            Panduan &amp; Video Tutorial
          </h1>
        </div>

        <div className="grid grid-cols-1 gap-5">
          {GUIDES.map((g) => (
            <div
              key={g.title}
              className="rounded-xl border border-zinc-800 bg-white/5 backdrop-blur-md p-5 space-y-3"
            >
              <div className="w-9 h-9 rounded-lg bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400">
                <g.icon className="w-5 h-5" />
              </div>
              <h2 className="text-sm font-bold text-white">{g.title}</h2>
              <ol className="list-decimal list-inside space-y-1.5 text-xs text-zinc-400">
                {g.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </div>
  );

  if (user) {
    return <DashboardShell userName={user.name}>{content}</DashboardShell>;
  }

  return (
    <div className="min-h-screen bg-[#060913] text-white px-4 py-10">
      <div className="mx-auto max-w-4xl space-y-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs text-zinc-400 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Beranda</span>
        </Link>
        {content}
      </div>
    </div>
  );
}
