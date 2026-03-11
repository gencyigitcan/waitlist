import { supabase, WaitlistEntry } from "@/lib/supabase";

export const dynamic = "force-dynamic";

async function getStats() {
    const { data: entries, error } = await supabase
        .from("waitlist")
        .select("*")
        .order("created_at", { ascending: false });

    if (error || !entries) return { total: 0, today: 0, projects: {} as Record<string, number>, recent: [] as WaitlistEntry[] };

    const todayStr = new Date().toISOString().slice(0, 10);
    const today = entries.filter((e: WaitlistEntry) => e.created_at.slice(0, 10) === todayStr).length;

    const projects: Record<string, number> = {};
    for (const e of entries as WaitlistEntry[]) {
        projects[e.project] = (projects[e.project] || 0) + 1;
    }

    return {
        total: entries.length,
        today,
        projects,
        recent: (entries as WaitlistEntry[]).slice(0, 5),
    };
}

export default async function AdminDashboardPage() {
    const stats = await getStats();

    const maxProjectCount = Math.max(...Object.values(stats.projects), 1);

    return (
        <div className="space-y-6">
            <h1 className="text-xl font-semibold text-white">Dashboard</h1>

            {/* Stat Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <StatCard label="Total Signups" value={stats.total} />
                <StatCard label="Today" value={stats.today} accent />
                <StatCard label="Projects" value={Object.keys(stats.projects).length} />
                <StatCard
                    label="This Week"
                    value={
                        ([] as WaitlistEntry[])
                            .concat(stats.recent)
                            .filter((e) => {
                                const d = new Date(e.created_at);
                                const now = new Date();
                                return now.getTime() - d.getTime() < 7 * 24 * 60 * 60 * 1000;
                            }).length
                    }
                />
            </div>

            {/* Project Distribution */}
            <div className="bg-neutral-900/50 border border-neutral-800/50 rounded-xl p-5">
                <h2 className="text-sm font-medium text-neutral-400 mb-4">Project Distribution</h2>
                {Object.keys(stats.projects).length === 0 ? (
                    <p className="text-neutral-600 text-sm">No data yet.</p>
                ) : (
                    <div className="space-y-3">
                        {Object.entries(stats.projects)
                            .sort((a, b) => b[1] - a[1])
                            .map(([project, count]) => (
                                <div key={project} className="flex items-center gap-3">
                                    <span className="text-sm text-neutral-300 w-24 truncate shrink-0">{project}</span>
                                    <div className="flex-1 bg-neutral-800/50 rounded-full h-2 overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500 rounded-full transition-all"
                                            style={{ width: `${(count / maxProjectCount) * 100}%` }}
                                        />
                                    </div>
                                    <span className="text-xs text-neutral-500 w-8 text-right">{count}</span>
                                </div>
                            ))}
                    </div>
                )}
            </div>

            {/* Recent Entries */}
            <div className="bg-neutral-900/50 border border-neutral-800/50 rounded-xl p-5">
                <h2 className="text-sm font-medium text-neutral-400 mb-4">Recent Entries</h2>
                {stats.recent.length === 0 ? (
                    <p className="text-neutral-600 text-sm">No entries yet.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="text-neutral-500 text-xs">
                                    <th className="text-left pb-3 font-medium">Email</th>
                                    <th className="text-left pb-3 font-medium">Project</th>
                                    <th className="text-left pb-3 font-medium hidden sm:table-cell">Source</th>
                                    <th className="text-right pb-3 font-medium">Date</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-800/50">
                                {stats.recent.map((entry) => (
                                    <tr key={entry.id}>
                                        <td className="py-2.5 text-neutral-300 pr-4">{entry.email}</td>
                                        <td className="py-2.5 pr-4">
                                            <span className="px-2 py-0.5 bg-violet-500/10 text-violet-400 rounded-md text-xs">
                                                {entry.project}
                                            </span>
                                        </td>
                                        <td className="py-2.5 text-neutral-500 hidden sm:table-cell pr-4">{entry.source || "—"}</td>
                                        <td className="py-2.5 text-neutral-500 text-right whitespace-nowrap">
                                            {new Date(entry.created_at).toLocaleDateString("en-US", {
                                                month: "short",
                                                day: "numeric",
                                            })}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

function StatCard({ label, value, accent }: { label: string; value: number; accent?: boolean }) {
    return (
        <div className="bg-neutral-900/50 border border-neutral-800/50 rounded-xl p-4">
            <p className="text-xs text-neutral-500 mb-1">{label}</p>
            <p className={`text-2xl font-semibold ${accent ? "text-violet-400" : "text-white"}`}>
                {value}
            </p>
        </div>
    );
}
