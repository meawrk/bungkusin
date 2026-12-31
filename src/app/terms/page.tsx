import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#060913] text-white px-4 py-12">
      <div className="mx-auto max-w-3xl space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs text-zinc-400 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Beranda</span>
        </Link>

        <div className="rounded-2xl border border-white/10 liquid-glass p-6 sm:p-8 space-y-5">
          <h1 className="text-2xl font-bold text-white">Syarat &amp; Ketentuan Bungkusin</h1>
          <p className="text-xs text-zinc-400">
            Terakhir diperbarui: Desember 2026
          </p>

          <div className="space-y-4 text-xs sm:text-sm text-zinc-300 leading-relaxed">
            <section className="space-y-1.5">
              <h2 className="font-bold text-white">1. Layanan &amp; Akses Akun</h2>
              <p>
                Bungkusin menyediakan akses langganan aplikasi digital (Paket Bersama dan Paket Pribadi) melalui Ekstensi Browser resmi Bungkusin. Pengguna dilarang mengubah kata sandi, email, atau pengaturan keamanan akun yang dibagikan pada Paket Bersama.
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="font-bold text-white">2. Batasan Perangkat</h2>
              <p>
                Setiap akun Bungkusin pada Paket Bersama dibatasi maksimal 1 perangkat aktif secara bersamaan untuk menjaga stabilitas akses dan mencegah pembatasan dari penyedia layanan.
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="font-bold text-white">3. Pembayaran &amp; Masa Aktif</h2>
              <p>
                Pembayaran dilakukan melalui metode QRIS yang tersedia. Masa aktif langganan berjalan sesuai durasi paket yang dipilih (30, 90, atau 180 hari) sejak status pembayaran terkonfirmasi.
              </p>
            </section>

            <section className="space-y-1.5">
              <h2 className="font-bold text-white">4. Bantuan &amp; Garansi</h2>
              <p>
                Jika terjadi kendala teknis atau sesi terputus, tim CS Bungkusin siap membantu pada jam operasional (Senin–Sabtu 09.00–22.00 WIB, Minggu 10.00–20.00 WIB) dengan garansi penggantian sesi selama masa aktif masih berlaku.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
