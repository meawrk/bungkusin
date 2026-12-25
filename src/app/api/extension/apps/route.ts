import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";

const SECRET = process.env.AUTH_SECRET || "bungkusin-super-secret-jwt-key-2026";

const APP_URLS: Record<string, string> = {
  chatgpt: "https://chatgpt.com",
  "chatgpt plus": "https://chatgpt.com",
  netflix: "https://www.netflix.com",
  "netflix 4k": "https://www.netflix.com",
  "prime video": "https://www.primevideo.com",
  youtube: "https://www.youtube.com",
  canva: "https://www.canva.com",
  capcut: "https://www.capcut.com",
  "envato elements": "https://elements.envato.com",
  vidio: "https://www.vidio.com",
  viu: "https://www.viu.com",
  wetv: "https://wetv.vip",
  iqiyi: "https://www.iq.com",
  grammarly: "https://app.grammarly.com",
  spotify: "https://open.spotify.com",
  quillbot: "https://quillbot.com",
  perplexity: "https://www.perplexity.ai",
  notion: "https://www.notion.so",
  deepl: "https://www.deepl.com",
  coursera: "https://www.coursera.org",
  claude: "https://claude.ai",
  midjourney: "https://www.midjourney.com",
  figma: "https://www.figma.com",
  cursor: "https://www.cursor.com",
};

function verifyExtensionToken(token: string): string | null {
  const lastDot = token.lastIndexOf(".");
  if (lastDot === -1) return null;
  const payload = token.slice(0, lastDot);
  const sig = token.slice(lastDot + 1);
  const expected = crypto.createHmac("sha256", SECRET).update(payload).digest("hex");
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!data.userId || !data.exp || Date.now() > data.exp) return null;
    return data.userId as string;
  } catch {
    return null;
  }
}

export async function GET(req: Request) {
  const auth = req.headers.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  const userId = verifyExtensionToken(token);

  if (!userId) {
    return NextResponse.json({ error: "Sesi tidak valid atau berakhir." }, { status: 401 });
  }

  const activeSub = await prisma.subscription.findFirst({
    where: { userId, status: "ACTIVE", endDate: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
    include: { package: true },
  });

  if (!activeSub) {
    return NextResponse.json({ subscription: null, apps: [] });
  }

  const appNames: string[] = JSON.parse(activeSub.package.apps);
  const pool = await prisma.appAccount.findMany({
    where: { accountType: activeSub.accountType, isActive: true },
  });

  const apps = appNames.map((name) => {
    const match = pool.find(
      (acc) => acc.appName.toLowerCase() === name.toLowerCase()
    );
    let cookies: unknown[] = [];
    if (match) {
      try {
        cookies = JSON.parse(match.cookiesJson);
      } catch {
        cookies = [];
      }
    }
    return {
      name,
      url: APP_URLS[name.toLowerCase()] || "https://bungkusin.id",
      cookies,
    };
  });

  return NextResponse.json({
    subscription: {
      packageName: activeSub.package.name,
      accountType: activeSub.accountType,
      endDate: activeSub.endDate.toISOString(),
    },
    apps,
  });
}
