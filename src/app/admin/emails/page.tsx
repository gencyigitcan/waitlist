"use client";

import { useEffect, useState } from "react";


const DEFAULT_FROM_NAME = "Antigravity";
const DEFAULT_SUBJECT = "Bekleme Listesine Eklendiniz ✓";
const DEFAULT_HTML = `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px; background: #0a0a0a; color: #e5e5e5; border-radius: 12px;">\n  <h2 style="color: #ffffff; margin: 0 0 16px;">Demo talebiniz alındı 🎉</h2>\n  <p style="line-height: 1.6; color: #a3a3a3;">Demo talebiniz alındı, bekleme listesine eklendiniz. Size en kısa sürede geri dönüş yapacağız.</p>\n  <hr style="border: none; border-top: 1px solid #262626; margin: 24px 0;" />\n  <p style="font-size: 12px; color: #525252;">Antigravity Waitlist Hub</p>\n</div>`;

export default function EmailTemplatesPage() {
    const [projects, setProjects] = useState<string[]>([]);
    const [selectedProject, setSelectedProject] = useState<string>("__default__");

    const [fromName, setFromName] = useState("");
    const [subject, setSubject] = useState("");
    const [html, setHtml] = useState("");
    
    // Global Settings (only for __default__)
    const [isRateLimitEnabled, setIsRateLimitEnabled] = useState(true);
    const [rateLimitMax, setRateLimitMax] = useState(3);
    const [rateLimitDays, setRateLimitDays] = useState(7);
    
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState({ type: "", text: "" });

    // Fetch list of unique projects from waitlist
    useEffect(() => {
        async function fetchProjects() {
            setLoading(true);
            try {
                const res = await fetch("/api/admin/projects");
                const json = await res.json();
                if (json.success && json.projects) {
                    setProjects(json.projects);
                }
            } catch (err) {
                console.error("Failed to fetch projects", err);
            }
            setLoading(false);
        }
        fetchProjects();
    }, []);

    // Load settings when selected project changes
    useEffect(() => {
        if (!selectedProject) return;

        async function loadSettings() {
            setFromName("");
            setSubject("");
            setHtml("");
            setIsRateLimitEnabled(true);
            setRateLimitMax(3);
            setRateLimitDays(7);
            setMessage({ type: "", text: "" });
            
            const res = await fetch(`/api/admin/settings?project=${encodeURIComponent(selectedProject)}`);
            const json = await res.json();
            
            if (json.success && json.data) {
                if (json.data.email_from_name) setFromName(json.data.email_from_name);
                if (json.data.email_subject) setSubject(json.data.email_subject);
                if (json.data.email_html) setHtml(json.data.email_html);
                if (json.data.is_rate_limit_enabled !== undefined) setIsRateLimitEnabled(json.data.is_rate_limit_enabled);
                if (json.data.rate_limit_max !== undefined) setRateLimitMax(json.data.rate_limit_max);
                if (json.data.rate_limit_days !== undefined) setRateLimitDays(json.data.rate_limit_days);
            } else if (selectedProject === "__default__") {
                // If the user selected Global Default but it's not saved in the DB yet, pre-populate the defaults
                setFromName(DEFAULT_FROM_NAME);
                setSubject(DEFAULT_SUBJECT);
                setHtml(DEFAULT_HTML);
            }
        }
        
        loadSettings();
    }, [selectedProject]);

    // Handle form submit
    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setMessage({ type: "", text: "" });

        try {
            const res = await fetch("/api/admin/settings", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    project: selectedProject,
                    email_from_name: fromName,
                    email_subject: subject,
                    email_html: html,
                    is_rate_limit_enabled: isRateLimitEnabled,
                    rate_limit_max: rateLimitMax,
                    rate_limit_days: rateLimitDays,
                })
            });

            const json = await res.json();
            if (json.success) {
                setMessage({ type: "success", text: "Settings saved successfully!" });
            } else {
                setMessage({ type: "error", text: json.message || "Failed to save settings." });
            }
        } catch {
            setMessage({ type: "error", text: "Network error. Please try again." });
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="text-neutral-500 text-sm">Loading projects...</div>;
    }

    if (projects.length === 0) {
        return (
            <div className="space-y-4">
                <h1 className="text-xl font-semibold text-white">Email Templates</h1>
                <div className="bg-neutral-900/50 border border-neutral-800/50 rounded-xl p-5">
                    <p className="text-neutral-500 text-sm">No projects found. Once people start signing up to the waitlist, projects will appear here.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <h1 className="text-xl font-semibold text-white">Email Templates</h1>
            <p className="text-sm text-neutral-400">
                Customize the confirmation email sent to users when they join the waitlist.
                Edit the <strong>Global Default</strong> to change the standard template, or select a specific project to override the default.
            </p>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
                
                {/* Left Sidebar: Project Selection */}
                <div className="lg:col-span-1 space-y-2">
                    <h3 className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-3">Select Template</h3>
                    
                    <button
                        onClick={() => setSelectedProject("__default__")}
                        className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                            selectedProject === "__default__" 
                            ? "bg-fuchsia-500/10 text-fuchsia-400 border border-fuchsia-500/20" 
                            : "text-neutral-300 hover:bg-neutral-800/50 border border-transparent"
                        }`}
                    >
                        Global Default
                    </button>
                    
                    {projects.length > 0 && (
                        <div className="pt-2 pb-1">
                            <h4 className="text-[10px] font-semibold text-neutral-600 uppercase tracking-wider">Project Overrides</h4>
                        </div>
                    )}
                    
                    {projects.map(p => (
                        <button
                            key={p}
                            onClick={() => setSelectedProject(p)}
                            className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                                selectedProject === p 
                                ? "bg-violet-500/10 text-violet-400 border border-violet-500/20" 
                                : "text-neutral-400 hover:bg-neutral-800/50 border border-transparent"
                            }`}
                        >
                            {p}
                        </button>
                    ))}
                </div>

                {/* Right Area: Form */}
                <div className="lg:col-span-3 bg-neutral-900/50 border border-neutral-800/50 rounded-xl p-5">
                    <form onSubmit={handleSave} className="space-y-4">
                        <div className="flex items-center justify-between border-b border-neutral-800/50 pb-4">
                            <h2 className="text-base font-medium text-white">
                                Editing <span className={selectedProject === "__default__" ? "text-fuchsia-400" : "text-violet-400"}>
                                    {selectedProject === "__default__" ? "Global Default" : selectedProject}
                                </span>
                            </h2>
                        </div>

                        {(selectedProject === "__default__" || selectedProject !== "__default__") && (
                            <div className="space-y-4 pt-2 pb-6 border-b border-neutral-800/50">
                                <h3 className={`text-sm font-semibold ${selectedProject === "__default__" ? "text-fuchsia-400" : "text-violet-400"}`}>
                                    {selectedProject === "__default__" ? "Global Settings / Rate Limiting" : "Project Quota / Rate Limiting"}
                                </h3>
                                
                                <div className="flex items-center gap-3">
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input 
                                            type="checkbox" 
                                            className="sr-only peer" 
                                            checked={isRateLimitEnabled}
                                            onChange={(e) => setIsRateLimitEnabled(e.target.checked)}
                                        />
                                        <div className={`w-9 h-5 bg-neutral-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all ${selectedProject === "__default__" ? "peer-checked:bg-fuchsia-600" : "peer-checked:bg-violet-600"}`}></div>
                                        <span className="ms-3 text-sm font-medium text-neutral-300">
                                            {selectedProject === "__default__" ? "Enable Global Rate Limiting" : "Enable Per-Project Rate Limiting"}
                                        </span>
                                    </label>
                                </div>

                                {isRateLimitEnabled && (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-1 duration-200">
                                        <div className="space-y-1.5">
                                            <label className="text-xs text-neutral-400 font-medium">Max Requests (Count)</label>
                                            <input
                                                type="number"
                                                value={rateLimitMax}
                                                onChange={(e) => setRateLimitMax(parseInt(e.target.value) || 0)}
                                                className={`w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:ring-1 ${selectedProject === "__default__" ? "focus:ring-fuchsia-500/50" : "focus:ring-violet-500/50"}`}
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-xs text-neutral-400 font-medium">Days Interval (Rolling Window)</label>
                                            <input
                                                type="number"
                                                value={rateLimitDays}
                                                onChange={(e) => setRateLimitDays(parseInt(e.target.value) || 0)}
                                                className={`w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:ring-1 ${selectedProject === "__default__" ? "focus:ring-fuchsia-500/50" : "focus:ring-violet-500/50"}`}
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="space-y-1.5">
                            <label className="text-xs text-neutral-400 font-medium">Sender Name (From)</label>
                            <input
                                type="text"
                                value={fromName}
                                onChange={(e) => setFromName(e.target.value)}
                                placeholder={DEFAULT_FROM_NAME}
                                className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:ring-1 focus:ring-violet-500/50"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs text-neutral-400 font-medium">Email Subject</label>
                            <input
                                type="text"
                                value={subject}
                                onChange={(e) => setSubject(e.target.value)}
                                placeholder={DEFAULT_SUBJECT}
                                className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-white text-sm focus:outline-none focus:ring-1 focus:ring-violet-500/50"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs text-neutral-400 font-medium">Email HTML Content</label>
                            <textarea
                                value={html}
                                onChange={(e) => setHtml(e.target.value)}
                                rows={10}
                                placeholder={DEFAULT_HTML}
                                className="w-full px-3 py-2 bg-neutral-950 border border-neutral-800 rounded-lg text-neutral-300 text-sm focus:outline-none focus:ring-1 focus:ring-violet-500/50 font-mono"
                            />
                        </div>

                        <div className="pt-2 flex items-center justify-between">
                            <div className="text-sm">
                                {message.text && (
                                    <span className={message.type === "success" ? "text-green-400" : "text-red-400"}>
                                        {message.text}
                                    </span>
                                )}
                            </div>
                            <button
                                type="submit"
                                disabled={saving}
                                className="px-4 py-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white rounded-lg text-sm font-medium transition-colors"
                            >
                                {saving ? "Saving..." : "Save Template"}
                            </button>
                        </div>
                    </form>
                </div>

            </div>
        </div>
    );
}
