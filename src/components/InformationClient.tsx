"use client";

import { useState } from "react";
import { Search, Megaphone, Sparkles, Tag, AlertTriangle } from "lucide-react";

interface AnnouncementItem {
  id: string;
  title: string;
  content: string;
  type: string;
  createdAt: string;
}

export default function InformationClient({
  announcements,
}: {
  announcements: AnnouncementItem[];
}) {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string>(announcements[0]?.id || "");

  const filtered = announcements.filter(
    (a) =>
      a.title.toLowerCase().includes(query.toLowerCase()) ||
      a.content.toLowerCase().includes(query.toLowerCase())
  );

  const selected =
    filtered.find((a) => a.id === selectedId) || filtered[0] || null;

  function renderIcon(type: string, size = "sm") {
    const cls = size === "lg" ? "w-10 h-10" : "w-5 h-5";
    if (type === "WARNING") return <AlertTriangle className={`${cls} text-amber-400`} />;
    if (type === "PROMO") return <Tag className={`${cls} text-sky-400`} />;
    if (type === "INFO") return <Megaphone className={`${cls} text-blue-400`} />;
    return <Sparkles className={`${cls} text-blue-300`} />;
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:h-[585px]">
      {/* Left Panel: Search & List */}
      <div className="lg:col-span-5 rounded-2xl liquid-glass p-4 flex flex-col h-full min-h-0">
        <div className="flex items-center gap-2.5 rounded-xl bg-white/5 backdrop-blur-md border border-white/15 px-3.5 py-2.5 mb-4 focus-within:border-blue-500 transition">
          <Search className="w-4 h-4 text-zinc-400 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari..."
            className="w-full bg-transparent text-xs text-white placeholder:text-zinc-400 outline-none"
          />
        </div>

        <div
          className="space-y-2.5 pr-1 flex-1"
          style={{ maxHeight: "495px", overflowY: "auto" }}
        >
          {filtered.length === 0 ? (
            <p className="text-xs text-zinc-500 text-center py-8">
              Informasi tidak ditemukan.
            </p>
          ) : (
            filtered.map((item) => {
              const isSelected = selected?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full text-left rounded-xl border p-3.5 transition flex items-start gap-3 cursor-pointer ${
                    isSelected
                      ? "border-blue-500 bg-blue-500/10"
                      : "border-zinc-800 bg-white/5 backdrop-blur-md hover:border-zinc-700"
                  }`}
                >
                  <div className="mt-0.5 shrink-0">{renderIcon(item.type, "sm")}</div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white leading-snug truncate">
                      {item.title}
                    </p>
                    <p className="text-[10px] text-zinc-400 mt-1">
                      {new Date(item.createdAt).toLocaleDateString("id-ID", {
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Right Panel: Detail */}
      <div className="lg:col-span-7 rounded-2xl liquid-glass p-6 flex flex-col justify-center">
        {selected ? (
          <div className="max-w-xl mx-auto w-full space-y-5">
            <div className="flex flex-col items-center text-center space-y-3 pb-5 border-b border-white/10">
              <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
                {renderIcon(selected.type, "lg")}
              </div>
              <h1 className="text-lg font-semibold text-white">{selected.title}</h1>
              <span className="text-[11px] text-zinc-400">
                {new Date(selected.createdAt).toLocaleString("id-ID", {
                  day: "2-digit",
                  month: "long",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            </div>

            <div className="text-xs sm:text-sm text-zinc-300 leading-relaxed whitespace-pre-line">
              {selected.content}
            </div>
          </div>
        ) : (
          <p className="text-xs text-zinc-500 text-center">
            Pilih informasi di sebelah kiri untuk melihat detail.
          </p>
        )}
      </div>
    </div>
  );
}
