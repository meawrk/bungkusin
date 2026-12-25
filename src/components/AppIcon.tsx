"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";

const DOMAIN_MAP: Record<string, { domain: string; bg: string }> = {
  chatgpt: { domain: "chatgpt.com", bg: "#ffffff" },
  "chatgpt plus": { domain: "chatgpt.com", bg: "#ffffff" },
  "gpt-4o / o3": { domain: "openai.com", bg: "#ffffff" },
  netflix: { domain: "netflix.com", bg: "#141414" },
  "netflix 4k": { domain: "netflix.com", bg: "#141414" },
  "prime video": { domain: "primevideo.com", bg: "#00a8e1" },
  youtube: { domain: "youtube.com", bg: "#ffffff" },
  canva: { domain: "canva.com", bg: "#00c4cc" },
  capcut: { domain: "capcut.com", bg: "#ffffff" },
  "envato elements": { domain: "elements.envato.com", bg: "#81b441" },
  vidio: { domain: "vidio.com", bg: "#ffffff" },
  viu: { domain: "viu.com", bg: "#18181b" },
  wetv: { domain: "wetv.vip", bg: "#ffffff" },
  iqiyi: { domain: "iq.com", bg: "#00be06" },
  grammarly: { domain: "grammarly.com", bg: "#15c39a" },
  spotify: { domain: "spotify.com", bg: "#191414" },
  quillbot: { domain: "quillbot.com", bg: "#499557" },
  perplexity: { domain: "perplexity.ai", bg: "#1fb8cd" },
  "perplexity pro": { domain: "perplexity.ai", bg: "#1fb8cd" },
  notion: { domain: "notion.so", bg: "#ffffff" },
  "notion ai": { domain: "notion.so", bg: "#ffffff" },
  deepl: { domain: "deepl.com", bg: "#0f2b46" },
  turnitin: { domain: "turnitin.com", bg: "#ffffff" },
  scribd: { domain: "scribd.com", bg: "#ffffff" },
  coursera: { domain: "coursera.org", bg: "#0056d2" },
  skillshare: { domain: "skillshare.com", bg: "#00ff84" },
  quizlet: { domain: "quizlet.com", bg: "#4255ff" },
  claude: { domain: "claude.ai", bg: "#ffffff" },
  "claude pro": { domain: "claude.ai", bg: "#ffffff" },
  "claude 3.7 sonnet": { domain: "claude.ai", bg: "#ffffff" },
  midjourney: { domain: "midjourney.com", bg: "#111111" },
  "hbo max": { domain: "max.com", bg: "#002be7" },
  "apple tv+": { domain: "tv.apple.com", bg: "#111111" },
  "adobe creative": { domain: "adobe.com", bg: "#da1f26" },
  figma: { domain: "figma.com", bg: "#1e1e1e" },
  "figma pro": { domain: "figma.com", bg: "#1e1e1e" },
  cursor: { domain: "cursor.com", bg: "#111111" },
  "cursor pro": { domain: "cursor.com", bg: "#111111" },
  "cursor pro (1b token)": { domain: "cursor.com", bg: "#111111" },
  "gemini pro": { domain: "gemini.google.com", bg: "#ffffff" },
  "runway gen-3": { domain: "runwayml.com", bg: "#111111" },
  runway: { domain: "runwayml.com", bg: "#111111" },
  elevenlabs: { domain: "elevenlabs.io", bg: "#ffffff" },
  "steam game portal": { domain: "store.steampowered.com", bg: "#171a21" },
  "steam portal": { domain: "store.steampowered.com", bg: "#171a21" },
  "all exclusive apps": { domain: "bungkusin.id", bg: "#7c3aed" },
};

export default function AppIcon({ name, size = "md" }: { name: string; size?: "sm" | "md" }) {
  const [failed, setFailed] = useState(false);
  const entry = DOMAIN_MAP[name.toLowerCase()];
  const boxClass = size === "sm" ? "w-6 h-6 rounded-md" : "w-11 h-11 rounded-xl";
  const imgClass = size === "sm" ? "w-4 h-4 rounded-sm" : "w-7 h-7 rounded-md";

  if (!entry || failed) {
    return (
      <div
        className={`${boxClass} bg-gradient-to-br from-blue-600 to-sky-600 flex items-center justify-center text-white shrink-0`}
      >
        <Sparkles className={size === "sm" ? "w-3.5 h-3.5" : "w-5 h-5"} />
      </div>
    );
  }

  return (
    <div
      className={`${boxClass} flex items-center justify-center shrink-0 shadow-sm overflow-hidden`}
      style={{ backgroundColor: entry.bg }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`https://www.google.com/s2/favicons?domain=${entry.domain}&sz=128`}
        alt={name}
        className={imgClass}
        loading="lazy"
        onError={() => setFailed(true)}
      />
    </div>
  );
}
