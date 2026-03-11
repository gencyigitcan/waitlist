"use client";

import { useEffect, useState, useMemo } from "react";

interface Entry {
    id: string;
    email: string;
    project: string;
    source: string;
    created_at: string;
}

export default function AdminEntriesPage() {
    const [entries, setEntries] = useState<Entry[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [projectFilter, setProjectFilter] = useState("all");

    useEffect(() => {
        fetchEntries();
    }, []);

    async function fetchEntries() {
        try {
            const res = await fetch("/api/admin/entries");
            const json = await res.json();
            if (json.success) setEntries(json.data);
        } catch (err) {
            console.error("Failed to fetch entries:", err);
        } finally {
            setLoading(false);
        }
    }

    const projects = useMemo(() => {
        const set = new Set(entries.map((e) => e.project));
        return Array.from(set).sort();
    }, [entries]);

    const filtered = useMemo(() => {
        return entries.filter((e) => {
            const matchProject =
                projectFilter === "all" || e.project === projectFilter;
            const q = searchQuery.toLowerCase();
            const matchSearch =
                !q ||
                e.email.toLowerCase().includes(q) ||
                e.source.toLowerCase().includes(q);
            return matchProject && matchSearch;
        });
    }, [entries, projectFilter, searchQuery]);

    function exportCSV() {
        const header = "Email,Project,Source,Date\n";
        const rows = filtered
            .map(
                (e) =>
                    `"${e.email}","${e.project}","${e.source}","${new Date(e.created_at).toISOString()}"`
            )
            .join("\n");
        const blob = new Blob([header + rows], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `waitlist-export-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    }

    return (
        <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <h1 className="text-xl font-semibold text-white">All Entries</h1>
                <button
                    onClick={exportCSV}
                    disabled={filtered.length === 0}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-neutral-800 hover:bg-neutral-700 disabled:opacity-40 border border-neutral-700 rounded-lg text-sm text-neutral-300 transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0"
                >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                    </svg>
                    Export CSV
                </button>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
                <input
                    type="text"
                    placeholder="Search email or source…"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="flex-1 px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:ring-1 focus:ring-violet-500/40 transition-all"
                />
                <select
                    value={projectFilter}
                    onChange={(e) => setProjectFilter(e.target.value)}
                    className="px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-sm text-neutral-300 focus:outline-none focus:ring-1 focus:ring-violet-500/40 cursor-pointer"
                >
                    <option value="all">All Projects</option>
                    {projects.map((p) => (
                        <option key={p} value={p}>
                            {p}
                        </option>
                    ))}
                </select>
            </div>

            {/* Table */}
            <div className="bg-neutral-900/50 border border-neutral-800/50 rounded-xl overflow-hidden">
                {loading ? (
                    <div className="p-8 text-center text-neutral-500 text-sm">Loading…</div>
                ) : filtered.length === 0 ? (
                    <div className="p-8 text-center text-neutral-500 text-sm">
                        {entries.length === 0 ? "No entries yet." : "No matching entries."}
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="text-neutral-500 text-xs border-b border-neutral-800/50">
                                    <th className="text-left px-4 py-3 font-medium">Email</th>
                                    <th className="text-left px-4 py-3 font-medium">Project</th>
                                    <th className="text-left px-4 py-3 font-medium hidden md:table-cell">Source</th>
                                    <th className="text-right px-4 py-3 font-medium">Date</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-800/30">
                                {filtered.map((entry) => (
                                    <tr key={entry.id} className="hover:bg-neutral-800/20 transition-colors">
                                        <td className="px-4 py-3 text-neutral-300">{entry.email}</td>
                                        <td className="px-4 py-3">
                                            <span className="px-2 py-0.5 bg-violet-500/10 text-violet-400 rounded-md text-xs">
                                                {entry.project}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-neutral-500 hidden md:table-cell">
                                            {entry.source || "—"}
                                        </td>
                                        <td className="px-4 py-3 text-neutral-500 text-right whitespace-nowrap">
                                            {new Date(entry.created_at).toLocaleDateString("en-US", {
                                                month: "short",
                                                day: "numeric",
                                                year: "numeric",
                                            })}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Count */}
                {!loading && filtered.length > 0 && (
                    <div className="px-4 py-2.5 border-t border-neutral-800/50 text-xs text-neutral-600">
                        {filtered.length} {filtered.length === 1 ? "entry" : "entries"}
                        {projectFilter !== "all" && ` in ${projectFilter}`}
                    </div>
                )}
            </div>
        </div>
    );
}
