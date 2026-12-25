"use client";

import { useEffect, useState } from "react";
import DashboardShell from "@/components/DashboardShell";
import { Star, ChevronDown } from "lucide-react";

const CATEGORIES = [
  "Layanan & Aplikasi",
  "Ekstensi Browser",
  "Pembayaran & Harga",
  "Customer Support",
];

export default function FeedbackPage() {
  const [userName, setUserName] = useState("Member");
  const [rating, setRating] = useState(5);
  const [category, setCategory] = useState("Layanan & Aplikasi");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (d.user?.name) setUserName(d.user.name);
      });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setSuccess("");
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, category, message }),
      });
      if (res.ok) {
        setMessage("");
        setSuccess("Terima kasih! Feedback Anda telah kami terima.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <DashboardShell userName={userName}>
      <div className="max-w-2xl rounded-2xl border border-zinc-800/80 liquid-glass p-6">
        <h1 className="text-base font-bold mb-1">
          Feedback & Saran
        </h1>
        <p className="text-xs text-zinc-400 mb-6">
          Bantu kami meningkatkan kualitas layanan Bungkusin.
        </p>

        {success && (
          <div className="mb-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30 px-4 py-2.5 text-xs text-emerald-400">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-[11px] font-semibold text-zinc-300 mb-2">
              Rating Kepuasan
            </label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  className="p-1.5 cursor-pointer"
                >
                  <Star
                    className={`w-6 h-6 ${
                      n <= rating ? "fill-amber-400 text-amber-400" : "text-zinc-600"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="relative">
            <label className="block text-[11px] font-semibold text-zinc-300 mb-1.5">
              Kategori
            </label>
            <button
              type="button"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="w-full flex items-center justify-between rounded-xl bg-white/5 backdrop-blur-md border border-white/15 px-3.5 py-2.5 text-xs text-white outline-none focus:border-blue-500 transition cursor-pointer"
            >
              <span>{category}</span>
              <ChevronDown
                className={`w-4 h-4 text-zinc-400 transition-transform ${
                  dropdownOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {dropdownOpen && (
              <div className="absolute left-0 right-0 mt-1.5 rounded-xl bg-[#060913]/95 backdrop-blur-xl border border-white/15 p-1.5 shadow-2xl z-20 space-y-1">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategory(cat);
                      setDropdownOpen(false);
                    }}
                    className={`w-full text-left rounded-lg px-3 py-2 text-xs transition cursor-pointer ${
                      category === cat
                        ? "bg-blue-500/15 text-[#7cb3ff] font-semibold"
                        : "text-zinc-300 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-zinc-300 mb-1.5">
              Pesan Feedback
            </label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tulis kritik, saran, atau pengalaman Anda..."
              className="w-full rounded-xl bg-white/5 backdrop-blur-md border border-zinc-800 px-3.5 py-2.5 text-xs outline-none focus:border-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913] font-bold text-xs px-6 py-3 hover:opacity-90 transition cursor-pointer"
          >
            {loading ? "Mengirim..." : "Kirim Feedback"}
          </button>
        </form>
      </div>
    </DashboardShell>
  );
}
