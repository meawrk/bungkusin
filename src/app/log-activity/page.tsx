import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import DashboardShell from "@/components/DashboardShell";

export default async function LogActivityPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const logs = await prisma.activityLog.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 30,
  });

  return (
    <DashboardShell userName={user.name}>
      <div
        className="rounded-2xl border border-zinc-800/80 liquid-glass p-4 sm:p-6 flex h-[min(36.5rem,calc(100dvh-8rem))] min-h-[20rem] flex-col"
      >
        <h1 className="text-base font-bold mb-5 shrink-0">
          Log Aktivitas
        </h1>

        <div
          className="min-w-0 overflow-x-auto pr-1 flex-1"
          style={{ maxHeight: "485px", overflowY: "auto" }}
        >
          <table className="w-full min-w-[38rem] text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-800 text-[11px] font-bold tracking-wider text-zinc-400">
                <th className="py-3 pr-4">Waktu</th>
                <th className="py-3 pr-4">Aksi</th>
                <th className="py-3 pr-4">Deskripsi</th>
                <th className="py-3 pr-4">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-zinc-900/40">
                  <td className="py-3 pr-4 text-zinc-400">
                    {new Date(log.createdAt).toLocaleString("id-ID")}
                  </td>
                  <td className="py-3 pr-4">
                    <span className="rounded bg-blue-500/15 border border-blue-500/30 px-2 py-0.5 text-[10px] font-bold text-blue-300">
                      {log.action
                        .toLowerCase()
                        .replace(/_/g, " ")
                        .replace(/\b\w/g, (c) => c.toUpperCase())}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-zinc-200">{log.description}</td>
                  <td className="py-3 pr-4 font-mono text-zinc-400">
                    {log.ipAddress || "127.0.0.1"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
}
