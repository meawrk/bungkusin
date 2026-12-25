import bcrypt from "bcryptjs";
import { prisma } from "./prisma";

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded() {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}

async function runSeed() {
  const pkgCount = await prisma.package.count();
  if (pkgCount === 0) {
    const packages = [
      {
        slug: "education",
        name: "EDUCATION",
        tagline: "Paket paling oke untuk Smart People",
        originalPrice: 60000,
        price: 39900,
        privatePrice: 79900,
        extendedTier: "FREE",
        codingTokens: "0 token",
        isLimited: false,
        features: JSON.stringify([
          "Akses ke 50+ Aplikasi Edukasi & Produktivitas",
          "Akses via Ekstensi Chrome",
          "Tidak termasuk Mobile App & Desktop App",
          "Tidak termasuk layanan streaming hiburan (Netflix, Prime, HBO)",
        ]),
        apps: JSON.stringify([
          "ChatGPT", "Grammarly", "Canva", "QuillBot", "Perplexity", "Notion",
          "Coursera", "Skillshare", "Turnitin", "Scribd", "DeepL", "Quizlet",
        ]),
      },
      {
        slug: "premium",
        name: "PREMIUM",
        tagline: "Paket pilihan para Hematers",
        originalPrice: 75000,
        price: 49900,
        privatePrice: 99000,
        extendedTier: "Lite",
        codingTokens: "200.000.000 token",
        isLimited: false,
        features: JSON.stringify([
          "Sudah termasuk Premium Portal Extended (Lite)",
          "Akses ke 90+ Aplikasi Premium & Streaming",
          "Akses ke Mobile App & Desktop App",
          "Coding Portal: 200.000.000 token",
        ]),
        apps: JSON.stringify([
          "ChatGPT", "Netflix", "Prime Video", "YouTube", "Canva", "CapCut",
          "Envato Elements", "Viu", "WeTV", "iQIYI", "Grammarly", "Spotify",
        ]),
      },
      {
        slug: "exclusive",
        name: "EXCLUSIVE",
        tagline: "Akses layanan lebih banyak, lebih banyak akun. Lebih GG, Ga gampang limit",
        originalPrice: 150000,
        price: 98000,
        privatePrice: 179000,
        extendedTier: "Starter",
        codingTokens: "500.000.000 token",
        isLimited: false,
        features: JSON.stringify([
          "Sudah termasuk Premium Portal Extended (Starter)",
          "Akses ke 100+ Aplikasi Premium & Eksklusif",
          "Akses ke Aplikasi Khusus untuk Paket Exclusive",
          "Akses ke Mobile App & Desktop App",
          "Coding Portal: 500.000.000 token",
        ]),
        apps: JSON.stringify([
          "ChatGPT", "Claude", "Midjourney", "Netflix", "HBO Max", "Apple TV+",
          "Adobe Creative", "Figma", "Cursor", "Envato Elements", "Perplexity", "Notion",
        ]),
      },
      {
        slug: "platinum",
        name: "PLATINUM",
        tagline: "Paket Bundling: Premium Portal Extended (Mega) + Paket Exclusive + Coding Portal",
        originalPrice: 300000,
        price: 199000,
        privatePrice: 349000,
        extendedTier: "MEGA",
        codingTokens: "1.000.000.000 token",
        isLimited: true,
        limitedSeats: 500,
        features: JSON.stringify([
          "Sudah termasuk Premium Portal Extended (MEGA)",
          "Akses ke Paket Exclusive (100+ Aplikasi)",
          "Prioritas akun sepi &amp; anti-limit",
          "Akses ke Mobile App & Desktop App",
          "Support Paket Bersama &amp; Pribadi",
        ]),
        apps: JSON.stringify([
          "All Exclusive Apps", "GPT-4o / o3", "Claude 3.7 Sonnet", "Gemini Pro",
          "Cursor Pro", "Midjourney", "Runway", "ElevenLabs", "Steam Portal",
        ]),
      },
    ];

    for (const pkg of packages) {
      await prisma.package.create({ data: pkg });
    }
  } else {
    const privatePrices: Record<string, number> = {
      education: 79900,
      premium: 99000,
      exclusive: 179000,
      platinum: 349000,
    };
    for (const [slug, privatePrice] of Object.entries(privatePrices)) {
      await prisma.package.updateMany({
        where: { slug, privatePrice: 0 },
        data: { privatePrice },
      });
    }
  }

  const voucherCount = await prisma.voucher.count();
  if (voucherCount === 0) {
    await prisma.voucher.createMany({
      data: [
        { code: "HEMAT10K", discountAmount: 10000, validFor: "premium,exclusive,platinum", isActive: true },
        { code: "BUNGKUSIN", discountAmount: 15000, validFor: "premium,exclusive,platinum", isActive: true },
      ],
    });
  }

  const annCount = await prisma.announcement.count();
  if (annCount < 8) {
    await prisma.announcement.createMany({
      data: [
        {
          title: "Pengumuman: Jam Operasional Layanan Bantuan",
          content: "Layanan bantuan aktif setiap hari Senin - Sabtu pukul 09.00 - 22.00 WIB dan Minggu pukul 10.00 - 20.00 WIB.",
          type: "INFO",
        },
        {
          title: "New Item Added: Consensus AI 3",
          content: "10 Desember 2026 - 18:20 WIB. Riset jurnal akademik kini lebih cepat dengan Consensus AI 3 di paket Education, Premium, dan Exclusive.",
          type: "NEW_SERVICE",
        },
        {
          title: "Gangguan Layanan: ChatGPT",
          content: "4 Desember 2026 - 12:53 WIB. Tim teknis sedang melakukan sinkronisasi node.",
          type: "WARNING",
        },
        {
          title: "New Service Added: Qwen AI",
          content: "4 Desember 2026 - 10:51 WIB. Kini tersedia di paket Premium, Exclusive, dan Platinum.",
          type: "NEW_SERVICE",
        },
        {
          title: "Payday Sale: Gajian Tiba, Waktunya Upgrade!",
          content: "27 November 2026 - 04:08 WIB. Gunakan kode HEMAT10K untuk potongan langsung.",
          type: "PROMO",
        },
        {
          title: "New Items Added: Prezi AI",
          content: "18 November 2026 - 18:27 WIB. Presentasi makin cepat dengan AI.",
          type: "NEW_SERVICE",
        },
        {
          title: "11.11 Mega Sale Telah Tiba!",
          content: "11 November 2026 - 04:48 WIB. Gunakan kode BUNGKUSIN untuk diskon Rp 15.000 pada paket Premium, Exclusive, dan Platinum.",
          type: "PROMO",
        },
        {
          title: "Update Ekstensi v4.0.0",
          content: "28 Oktober 2026 - 09:00 WIB. Pembaruan keamanan dan kecepatan akses 1x klik untuk seluruh layanan.",
          type: "INFO",
        },
      ],
    });
  }

  const ownerEmail = "owner@bungkusin.id";
  if (!(await prisma.user.findUnique({ where: { email: ownerEmail } }))) {
    await prisma.user.create({
      data: {
        name: "Owner Bungkusin",
        email: ownerEmail,
        passwordHash: await bcrypt.hash("owner123", 10),
        role: "OWNER",
      },
    });
  }

  const itEmail = "it@bungkusin.id";
  if (!(await prisma.user.findUnique({ where: { email: itEmail } }))) {
    await prisma.user.create({
      data: {
        name: "Tim IT Bungkusin",
        email: itEmail,
        passwordHash: await bcrypt.hash("it123", 10),
        role: "IT_ADMIN",
      },
    });
  }

  const demoEmail = "justinsaefullah@gmail.com";
  const existingUser = await prisma.user.findUnique({ where: { email: demoEmail } });
  if (!existingUser) {
    const hash = await bcrypt.hash("password123", 10);
    const user = await prisma.user.create({
      data: {
        name: "Justin Saepuloh",
        email: demoEmail,
        whatsapp: "081234567890",
        passwordHash: hash,
        role: "MEMBER",
      },
    });

    const premiumPkg = await prisma.package.findUnique({ where: { slug: "premium" } });
    if (premiumPkg) {
      await prisma.order.createMany({
        data: [
          {
            invoiceNumber: "INV06102026161143",
            userId: user.id,
            packageId: premiumPkg.id,
            amount: 49900,
            discount: 0,
            adminFee: 1100,
            totalAmount: 51000,
            paymentMethod: "Qris by ShopeePay",
            status: "PAID",
          },
          {
            invoiceNumber: "INV03092026153626",
            userId: user.id,
            packageId: premiumPkg.id,
            amount: 49900,
            discount: 0,
            adminFee: 1100,
            totalAmount: 51000,
            paymentMethod: "Qris by ShopeePay",
            status: "PAID",
          },
        ],
      });

      await prisma.redeemCode.create({
        data: {
          code: "BUNGKUS-VIP-2026",
          packageId: premiumPkg.id,
          isUsed: false,
        },
      });
    }

    await prisma.activityLog.create({
      data: {
        userId: user.id,
        action: "ACCOUNT_CREATED",
        description: "Akun demo berhasil dibuat",
        ipAddress: "127.0.0.1",
        userAgent: "Bungkusin Web",
      },
    });
  }
}
