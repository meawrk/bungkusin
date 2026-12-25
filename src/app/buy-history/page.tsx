import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import DashboardShell from "@/components/DashboardShell";

export default async function BuyHistoryPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: { package: true },
  });

  return (
    <DashboardShell userName={user.name}>
      <div className="rounded-2xl border border-zinc-800/80 liquid-glass p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <h1 className="text-base font-bold">
            Riwayat Pembayaran Saya
          </h1>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[42rem] text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-800 text-[11px] font-bold tracking-wider text-zinc-400">
                <th className="py-3 pr-4">Tanggal & Waktu</th>
                <th className="py-3 pr-4">ID Faktur</th>
                <th className="py-3 pr-4">Paket</th>
                <th className="py-3 pr-4">Total</th>
                <th className="py-3 pr-4">Metode Pembayaran</th>
                <th className="py-3 pr-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-zinc-500">
                    Belum ada riwayat pembelian.
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id} className="hover:bg-zinc-900/40">
                    <td className="py-3.5 pr-4 text-zinc-300">
                      {new Date(order.createdAt).toLocaleString("id-ID", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="py-3.5 pr-4 font-mono text-zinc-200">
                      {order.invoiceNumber}
                    </td>
                    <td className="py-3.5 pr-4 font-semibold text-blue-300">
                      {order.package.name}{" "}
                      <span
                        className={`ml-1.5 rounded-full backdrop-blur-md border px-2 py-0.5 text-[10px] font-semibold ${
                          order.accountType === "PRIVATE"
                            ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                            : "border-amber-400/30 bg-amber-400/10 text-amber-300"
                        }`}
                      >
                        {order.accountType === "PRIVATE" ? "Pribadi" : "Bersama"}
                      </span>
                    </td>
                    <td className="py-3.5 pr-4 font-semibold text-white">
                      Rp {order.totalAmount.toLocaleString("id-ID")}
                    </td>
                    <td className="py-3.5 pr-4 text-zinc-300">{order.paymentMethod}</td>
                    <td className="py-3.5 pr-4">
                      <span className="inline-block rounded bg-emerald-500 px-2.5 py-0.5 text-[10px] font-bold text-white lowercase">
                        {order.status.toLowerCase()}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <p className="mt-5 text-[11px] font-mono text-zinc-500">
          Showing {orders.length > 0 ? 1 : 0} TO {orders.length} OF {orders.length} Results
        </p>
      </div>
    </DashboardShell>
  );
}
