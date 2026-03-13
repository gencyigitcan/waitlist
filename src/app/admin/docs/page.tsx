"use client";

import { useState } from "react";

export default function DocsPage() {
    const [baseUrl, setBaseUrl] = useState(typeof window !== "undefined" ? window.location.origin : "https://your-domain.com");

    const snippet = `
<!-- Antigravity Waitlist Integration -->
<script>
  async function joinWaitlist(email, project, source = "") {
    try {
      const response = await fetch("${baseUrl}/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, project, source })
      });
      return await response.json();
    } catch (err) {
      console.error("Waitlist error:", err);
      return { success: false, message: "Network error" };
    }
  }
</script>
    `.trim();

    return (
        <div className="max-w-4xl space-y-8 pb-12">
            <header className="space-y-2">
                <h1 className="text-2xl font-semibold text-white">Setup & Documentation</h1>
                <p className="text-neutral-400">Learn how to connect your projects to the Antigravity Waitlist Hub.</p>
            </header>

            {/* Quick Start */}
            <section className="bg-neutral-900/50 border border-neutral-800/50 rounded-2xl overflow-hidden">
                <div className="p-6 border-b border-neutral-800/50 flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-medium text-white">Quick Integration</h2>
                        <p className="text-sm text-neutral-500">Add this snippet to your website's <code>&lt;head&gt;</code> or before <code>&lt;/body&gt;</code>.</p>
                    </div>
                    <div className="px-3 py-1 bg-violet-500/10 text-violet-400 rounded-full text-xs font-semibold uppercase tracking-wider">
                        Frontend
                    </div>
                </div>
                <div className="p-6 space-y-4">
                    <div className="bg-neutral-950 rounded-xl p-4 border border-neutral-800 relative group">
                        <pre className="text-xs text-neutral-300 overflow-x-auto font-mono leading-relaxed">
                            {snippet}
                        </pre>
                        <button 
                            onClick={() => navigator.clipboard.writeText(snippet)}
                            className="absolute top-4 right-4 p-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                            title="Copy to clipboard"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
                            </svg>
                        </button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div className="p-4 bg-neutral-800/30 rounded-xl border border-neutral-800/50">
                            <span className="text-xs font-bold text-neutral-500 block mb-1">EMAIL</span>
                            <p className="text-neutral-300 italic">"user@example.com"</p>
                        </div>
                        <div className="p-4 bg-neutral-800/30 rounded-xl border border-neutral-800/50">
                            <span className="text-xs font-bold text-neutral-500 block mb-1">PROJECT</span>
                            <p className="text-neutral-300 italic">"my-cool-app"</p>
                        </div>
                        <div className="p-4 bg-neutral-800/30 rounded-xl border border-neutral-800/50">
                            <span className="text-xs font-bold text-neutral-500 block mb-1">SOURCE (Optional)</span>
                            <p className="text-neutral-300 italic">"product-hunt", "footer"</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Quota Management Explainer */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-neutral-900/50 border border-neutral-800/50 rounded-2xl p-6 space-y-4">
                    <div className="w-10 h-10 bg-fuchsia-500/10 rounded-xl flex items-center justify-center">
                        <svg className="w-5 h-5 text-fuchsia-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-medium text-white">Dynamic Quotas</h3>
                    <p className="text-sm text-neutral-400 leading-relaxed">
                        Each project can have its own rate limiting rules. If not configured, the <strong>Global Default</strong> settings will be applied. 
                    </p>
                    <ul className="text-sm text-neutral-500 space-y-2 list-disc list-inside">
                        <li>Limit by email address per project</li>
                        <li>Configurable rolling window (days)</li>
                        <li>Automatic <code>429 Too Many Requests</code> response</li>
                    </ul>
                </div>

                <div className="bg-neutral-900/50 border border-neutral-800/50 rounded-2xl p-6 space-y-4">
                    <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center">
                        <svg className="w-5 h-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-medium text-white">Automated Emails</h3>
                    <p className="text-sm text-neutral-400 leading-relaxed">
                        When someone joins, they automatically receive a confirmation email. You can customize templates per project in the <strong>Email Templates</strong> section.
                    </p>
                    <ul className="text-sm text-neutral-500 space-y-2 list-disc list-inside">
                        <li>Custom sender names</li>
                        <li>HTML supported templates</li>
                        <li>Admin notifications (Resend required)</li>
                    </ul>
                </div>
            </section>

            {/* API Documentation */}
            <section className="space-y-4">
                <h2 className="text-xl font-semibold text-white">API Reference</h2>
                <div className="bg-neutral-900/50 border border-neutral-800/50 rounded-2xl overflow-hidden divide-y divide-neutral-800/50">
                    <div className="p-4 flex items-center gap-4">
                        <span className="px-2 py-1 bg-green-500/10 text-green-400 text-xs font-bold rounded">POST</span>
                        <code className="text-sm text-neutral-300">/api/waitlist</code>
                    </div>
                    <div className="p-6 space-y-4">
                        <h4 className="text-xs font-semibold text-neutral-500 uppercase tracking-widest">Request Body</h4>
                        <div className="bg-neutral-950 p-4 rounded-xl border border-neutral-800 font-mono text-xs text-neutral-400">
                            {`{
  "email": "string (required)",
  "project": "string (required)",
  "source": "string (optional)"
}`}
                        </div>
                        
                        <h4 className="text-xs font-semibold text-neutral-500 uppercase tracking-widest pt-2">Responses</h4>
                        <div className="space-y-2">
                             <div className="flex items-center justify-between text-xs">
                                <span className="text-green-400 font-medium">200 OK</span>
                                <span className="text-neutral-500">Waitlist entry created</span>
                            </div>
                            <div className="flex items-center justify-between text-xs">
                                <span className="text-red-400 font-medium">400 Bad Request</span>
                                <span className="text-neutral-500">Missing fields or invalid email</span>
                            </div>
                            <div className="flex items-center justify-between text-xs">
                                <span className="text-orange-400 font-medium">429 Rate Limit</span>
                                <span className="text-neutral-500">Quota exceeded for this project</span>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
