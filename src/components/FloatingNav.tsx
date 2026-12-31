"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Home,
  Info,
  MessageCircle,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Headphones,
  Send,
  Paperclip,
  Smile,
  Plus,
  Search,
  X,
} from "lucide-react";
import AppIcon from "./AppIcon";

type TabType = "home" | "chat" | "info";

interface ChatMsg {
  sender: "bot" | "user";
  text: string;
  time: string;
}

const QUICK_REPLIES: Record<string, string> = {
  Akun: "Untuk kendala akun (ubah nama, reset kata sandi, atau cek status langganan), Anda bisa langsung ke menu Pengaturan Akun atau Dashboard.",
  "Akses Layanan":
    "Pastikan paket langganan Anda berstatus AKTIF, lalu unduh Ekstensi Browser di Dashboard dan ikuti panduan di menu Tutorial untuk akses 1x klik.",
  Informasi:
    "Cek promo terbaru (kode HEMAT10K / BUNGKUSIN) dan update layanan di menu Informasi.",
  "Kendala Teknis":
    "Jika ekstensi mengalami kendala, coba refresh halaman atau login ulang di ekstensi. Admin kami juga siap membantu Senin-Sabtu 09.00-22.00 WIB.",
};

function getBotReply(input: string): string {
  const lower = input.toLowerCase();
  if (lower.includes("akun") || lower.includes("password") || lower.includes("sandi")) {
    return QUICK_REPLIES["Akun"];
  }
  if (lower.includes("akses") || lower.includes("ekstensi") || lower.includes("login")) {
    return QUICK_REPLIES["Akses Layanan"];
  }
  if (lower.includes("promo") || lower.includes("voucher") || lower.includes("info")) {
    return QUICK_REPLIES["Informasi"];
  }
  return "Terima kasih telah menghubungi CS Bungkusin! Pesan Anda sudah kami terima. Untuk respon cepat, Anda juga bisa memilih topik cepat atau menghubungi admin di jam operasional.";
}

export default function FloatingNav({ homeHref = "/" }: { homeHref?: string }) {
  const [open, setOpen] = useState(false);
  const [showBanner, setShowBanner] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>("chat");
  const [chatStarted, setChatStarted] = useState(true);
  const [inputMsg, setInputMsg] = useState("");
  const [showEmoji, setShowEmoji] = useState(false);
  const [showMention, setShowMention] = useState(false);
  const [mentionQuery, setMentionQuery] = useState("");
  const [quickReplies, setQuickReplies] = useState<Record<string, string>>(QUICK_REPLIES);
  const [sessionId, setSessionId] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let sid = localStorage.getItem("bungkusin_chat_sid");
    if (!sid) {
      sid = `sid_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      localStorage.setItem("bungkusin_chat_sid", sid);
    }
    setSessionId(sid);

    fetch("/api/bot-faqs")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.faqs) && d.faqs.length > 0) {
          const map: Record<string, string> = {};
          for (const f of d.faqs) map[f.topic] = f.reply;
          setQuickReplies(map);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!open || !chatStarted || !sessionId) return;
    const loadHistory = () => {
      fetch(`/api/chat?sessionId=${sessionId}`)
        .then((r) => r.json())
        .then((d) => {
          if (Array.isArray(d.messages) && d.messages.length > 0) {
            setMessages([
              {
                sender: "bot",
                text: "Halo! Selamat datang di Layanan Pelanggan Bungkusin.\n\nAda yang bisa kami bantu hari ini terkait akun, akses layanan, atau kendala teknis lainnya?",
                time: "CS",
              },
              ...d.messages.map((m: { sender: string; text: string; createdAt: string }) => ({
                sender: m.sender === "user" ? "user" : "bot",
                text: m.text,
                time: new Date(m.createdAt).toLocaleTimeString("id-ID", {
                  hour: "2-digit",
                  minute: "2-digit",
                }),
              })),
            ]);
          }
        })
        .catch(() => {});
    };
    loadHistory();
    const timer = setInterval(loadHistory, 4000);
    return () => clearInterval(timer);
  }, [open, chatStarted, sessionId]);

  const MENTION_APPS = ["ChatGPT", "Canva", "Netflix", "Viu", "Vidio"];
  const EMOJIS = ["👋", "🙏", "😊", "🔥", "✅", "❓", "💬", "⚡"];
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      sender: "bot",
      text: "Halo! Selamat datang di Layanan Pelanggan Bungkusin.\n\nAda yang bisa kami bantu hari ini terkait akun, akses layanan, atau kendala teknis lainnya?",
      time: "Sekarang",
    },
  ]);

  useEffect(() => {
    if (chatBoxRef.current) {
      chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
    }
  }, [messages, open, chatStarted]);

  function sendUserMessage(text: string, customReply?: string) {
    const trimmed = text.trim();
    if (!trimmed) return;
    const now = new Date().toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
    const replyText = customReply || getBotReply(trimmed);
    setMessages((prev) => [
      ...prev,
      { sender: "user", text: trimmed, time: now },
      { sender: "bot", text: replyText, time: now },
    ]);
    setInputMsg("");

    if (sessionId) {
      fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, sender: "user", text: trimmed }),
      })
        .then(() =>
          fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sessionId, sender: "bot", text: replyText }),
          })
        )
        .catch(() => {});
    }
  }

  return (
    <div className="fixed bottom-3 right-3 sm:bottom-5 sm:right-5 z-50 flex max-w-[calc(100vw-1.5rem)] flex-col items-end gap-3">
      {/* Popup Container */}
      {open && (
        <div className="flex w-[min(20rem,calc(100vw-1.5rem))] max-h-[min(38rem,calc(100dvh-6rem))] flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#060913]/95 shadow-2xl backdrop-blur-xl">
          {chatStarted ? (
            /* Chatbot View */
            <>
              <div className="bg-white/5 border-b border-white/10 text-white px-3.5 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-lg bg-[#060913] flex items-center justify-center shrink-0">
                    <img
                      src="/logo-bungkusin.png"
                      alt="Bungkusin"
                      className="w-6 h-6 rounded-md object-contain logo-brand"
                    />
                  </span>
                  <span className="text-xs font-bold tracking-wide">CS Bungkusin</span>
                </div>
                <button
                  type="button"
                  onClick={() => setChatStarted(false)}
                  title="Informasi"
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition cursor-pointer"
                >
                  <Info className="w-4 h-4" />
                </button>
              </div>

              <div
                ref={chatBoxRef}
                className="min-h-0 flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#090d1a]"
              >
                {messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs whitespace-pre-line leading-relaxed ${
                        m.sender === "user"
                          ? "bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913] font-medium"
                          : "bg-white/10 border border-white/10 text-zinc-200"
                      }`}
                    >
                      <p>{m.text}</p>
                      <p
                        className={`text-[9px] mt-1 text-right ${
                          m.sender === "user" ? "text-[#060913]/70" : "text-zinc-400"
                        }`}
                      >
                        {m.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="relative border-t border-white/10 bg-white/5 p-2.5 space-y-2">
                {/* Pinned Quick Reply Strip */}
                <div className="flex gap-1.5 overflow-x-auto pb-1">
                  {Object.keys(quickReplies).map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => sendUserMessage(topic, quickReplies[topic])}
                      className="shrink-0 rounded-full border border-[#7cb3ff]/40 bg-blue-500/10 px-2.5 py-1 text-[10px] font-medium text-[#7cb3ff] hover:bg-blue-500/20 transition cursor-pointer"
                    >
                      {topic}
                    </button>
                  ))}
                </div>
                {/* Emoji Picker */}
                {showEmoji && (
                  <div className="absolute bottom-full left-2 mb-2 rounded-xl bg-[#060913] border border-white/15 p-2 shadow-2xl flex gap-1.5 z-20">
                    {EMOJIS.map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => {
                          setInputMsg((prev) => prev + em);
                          setShowEmoji(false);
                        }}
                        className="w-7 h-7 rounded-lg hover:bg-white/10 flex items-center justify-center text-sm cursor-pointer"
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                )}

                {/* Mention App Picker */}
                {showMention && (
                  <div className="absolute bottom-full left-0 right-0 mb-2 mx-2 rounded-2xl bg-[#060913]/95 backdrop-blur-xl border border-white/15 p-3 shadow-2xl z-20">
                    <div className="flex items-center gap-2 rounded-lg bg-white/5 border border-white/10 px-2.5 py-1.5 mb-2.5">
                      <Search className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                      <input
                        type="text"
                        value={mentionQuery}
                        onChange={(e) => setMentionQuery(e.target.value)}
                        placeholder="Cari Aplikasi"
                        className="w-full bg-transparent text-[11px] text-white placeholder:text-zinc-400 outline-none"
                      />
                    </div>
                    <div
                      className="grid grid-cols-4 gap-2 pr-1"
                      style={{ maxHeight: "170px", overflowY: "auto" }}
                    >
                      {MENTION_APPS.filter((a) =>
                        a.toLowerCase().includes(mentionQuery.toLowerCase())
                      ).map((app) => (
                        <button
                          key={app}
                          type="button"
                          onClick={() => {
                            setInputMsg((prev) => `${prev}@${app} `);
                            setShowMention(false);
                            setMentionQuery("");
                          }}
                          className="flex flex-col items-center gap-1 rounded-xl p-1.5 hover:bg-white/10 transition cursor-pointer"
                        >
                          <AppIcon name={app} size="sm" />
                          <span className="text-[9px] text-zinc-300 truncate w-full text-center">
                            {app}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <input
                  type="text"
                  value={inputMsg}
                  onChange={(e) => setInputMsg(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      sendUserMessage(inputMsg);
                    }
                  }}
                  placeholder="Ketik Pesan...."
                  className="w-full bg-transparent px-1 py-1 text-xs text-white placeholder:text-zinc-400 outline-none"
                />

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-zinc-400">
                    <input
                      ref={fileInputRef}
                      type="file"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) sendUserMessage(`📎 Lampiran: ${file.name}`);
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      title="Lampirkan File"
                      className="p-1.5 rounded-lg hover:bg-white/10 hover:text-white transition cursor-pointer"
                    >
                      <Paperclip className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowEmoji(!showEmoji);
                        setShowMention(false);
                      }}
                      title="Emoticon"
                      className="p-1.5 rounded-lg hover:bg-white/10 hover:text-white transition cursor-pointer"
                    >
                      <Smile className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowMention(!showMention);
                        setShowEmoji(false);
                      }}
                      title="Mention Aplikasi"
                      className="p-1.5 rounded-lg hover:bg-white/10 hover:text-white transition cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => sendUserMessage(inputMsg)}
                    className="inline-flex items-center gap-1 rounded-xl bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913] px-3 py-1.5 text-[11px] font-bold hover:opacity-90 transition cursor-pointer"
                  >
                    <span>Kirim</span>
                    <Send className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            /* Info View */
            <>
              <div className="bg-white/5 border-b border-white/10 text-white px-3.5 py-3 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setChatStarted(true)}
                  className="p-1 rounded-lg hover:bg-white/10 transition cursor-pointer"
                  title="Kembali ke Chat"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-bold">Informasi Bungkusin</span>
              </div>

              <div className="p-4">
                <div
                  className="max-h-[min(20rem,calc(100dvh-12rem))] space-y-2.5 overflow-y-auto pr-1 text-xs"
                >
                  <div className="rounded-xl bg-white/5 border border-white/10 p-3 space-y-1">
                    <p className="font-semibold text-white">Jam Layanan Bantuan</p>
                    <p className="text-[11px] text-zinc-400">Senin - Sabtu: 09.00 - 22.00 WIB</p>
                    <p className="text-[11px] text-zinc-400">Minggu: 10.00 - 20.00 WIB</p>
                  </div>
                  <div className="rounded-xl bg-white/5 border border-white/10 p-3 space-y-1">
                    <p className="font-semibold text-white">Payday Sale: Gajian Tiba!</p>
                    <p className="text-[11px] text-zinc-400">Gunakan kode HEMAT10K untuk potongan langsung Rp 10.000.</p>
                  </div>
                  <div className="rounded-xl bg-white/5 border border-white/10 p-3 space-y-1">
                    <p className="font-semibold text-white">Update Ekstensi v4.0.0</p>
                    <p className="text-[11px] text-zinc-400">Akses 1x klik lebih cepat dan stabil di Chrome &amp; Edge.</p>
                  </div>
                  <Link
                    href="/information"
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between rounded-xl bg-white/5 border border-white/15 px-3.5 py-2.5 text-xs font-medium text-white hover:bg-white/10 transition"
                  >
                    <span>Buka Halaman Informasi</span>
                    <ChevronRight className="w-4 h-4 text-zinc-400" />
                  </Link>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Banner Layanan Bantuan di atas FAB */}
      {!open && showBanner && (
        <div className="hidden sm:block w-[min(16rem,calc(100vw-1.5rem))] rounded-2xl bg-[#060913]/90 backdrop-blur-xl border border-white/15 p-3.5 shadow-2xl">
          <div className="flex items-center justify-between mb-1.5">
            <span className="rounded-full bg-gradient-to-r from-[#7cb3ff] to-[#4f8cff] text-[#060913] px-2.5 py-0.5 text-[10px] font-bold">
              Layanan Bantuan
            </span>
            <button
              type="button"
              onClick={() => setShowBanner(false)}
              className="text-zinc-400 hover:text-white cursor-pointer"
              title="Tutup"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="text-[11px] text-zinc-400 space-y-0.5">
            <p><strong className="text-zinc-200">Senin - Sabtu:</strong> 09.00 - 22.00 WIB</p>
            <p><strong className="text-zinc-200">Minggu:</strong> 10.00 - 20.00 WIB</p>
          </div>
        </div>
      )}

      {/* Single Circular FAB Button */}
      <button
        type="button"
        onClick={() => setOpen(!open)}
        title="Layanan Bantuan"
        className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#7cb3ff] to-[#4f8cff] text-[#060913] shadow-lg shadow-blue-500/30 hover:scale-105 transition cursor-pointer"
      >
        {open ? <ChevronDown className="w-5 h-5" /> : <MessageCircle className="w-5 h-5" />}
      </button>
    </div>
  );
}
