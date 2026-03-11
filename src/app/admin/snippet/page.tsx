"use client";

import { useState } from "react";

export default function AdminSnippetPage() {
    const [copied, setCopied] = useState(false);
    const [host, setHost] = useState("https://your-domain.vercel.app");

    const snippet = `<!-- Antigravity Waitlist Form -->
<div id="ag-waitlist-form"></div>
<script>
(function() {
  var API = "${host}/api/waitlist";
  var PROJECT = "YOUR_PROJECT_NAME";
  var SOURCE = window.location.hostname;

  var container = document.getElementById("ag-waitlist-form");
  if (!container) return;

  container.innerHTML = \`
    <form id="ag-form" style="display:flex;gap:8px;max-width:420px;">
      <input
        id="ag-email"
        type="email"
        placeholder="Enter your email"
        required
        style="flex:1;padding:10px 14px;border:1px solid #333;border-radius:8px;background:#111;color:#fff;font-size:14px;outline:none;"
      />
      <button
        type="submit"
        style="padding:10px 20px;background:#7c3aed;color:#fff;border:none;border-radius:8px;font-size:14px;cursor:pointer;white-space:nowrap;"
      >Join Waitlist</button>
    </form>
    <p id="ag-msg" style="margin-top:8px;font-size:13px;color:#888;"></p>
  \`;

  document.getElementById("ag-form").addEventListener("submit", function(e) {
    e.preventDefault();
    var email = document.getElementById("ag-email").value;
    var msg = document.getElementById("ag-msg");
    var btn = e.target.querySelector("button");

    btn.disabled = true;
    btn.textContent = "Submitting…";
    msg.textContent = "";

    fetch(API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email, project: PROJECT, source: SOURCE })
    })
    .then(function(r) { return r.json(); })
    .then(function(data) {
      msg.style.color = data.success ? "#22c55e" : "#ef4444";
      msg.textContent = data.message;
      if (data.success) document.getElementById("ag-email").value = "";
    })
    .catch(function() {
      msg.style.color = "#ef4444";
      msg.textContent = "Something went wrong. Please try again.";
    })
    .finally(function() {
      btn.disabled = false;
      btn.textContent = "Join Waitlist";
    });
  });
})();
</script>`;

    function copyToClipboard() {
        navigator.clipboard.writeText(snippet);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }

    return (
        <div className="space-y-5">
            <h1 className="text-xl font-semibold text-white">Embed Snippet</h1>
            <p className="text-sm text-neutral-400">
                Copy the HTML snippet below and paste it into any landing page to show a waitlist form.
                Update <code className="text-violet-400">YOUR_PROJECT_NAME</code> and the API host.
            </p>

            {/* Host config */}
            <div>
                <label className="text-xs text-neutral-500 mb-1 block">API Host</label>
                <input
                    type="text"
                    value={host}
                    onChange={(e) => setHost(e.target.value)}
                    className="w-full max-w-md px-3 py-2 bg-neutral-900 border border-neutral-800 rounded-lg text-sm text-white placeholder:text-neutral-600 focus:outline-none focus:ring-1 focus:ring-violet-500/40 transition-all"
                />
            </div>

            {/* Snippet */}
            <div className="relative">
                <button
                    onClick={copyToClipboard}
                    className="absolute top-3 right-3 px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 rounded-md text-xs text-neutral-300 transition-colors cursor-pointer z-10"
                >
                    {copied ? "Copied ✓" : "Copy"}
                </button>
                <pre className="bg-neutral-900/80 border border-neutral-800/50 rounded-xl p-5 pr-24 overflow-x-auto text-xs text-neutral-400 leading-relaxed">
                    <code>{snippet}</code>
                </pre>
            </div>

            {/* Instructions */}
            <div className="bg-neutral-900/50 border border-neutral-800/50 rounded-xl p-5 space-y-3">
                <h2 className="text-sm font-medium text-neutral-300">Setup Instructions</h2>
                <ol className="text-sm text-neutral-400 space-y-2 list-decimal list-inside">
                    <li>Replace <code className="text-violet-400">YOUR_PROJECT_NAME</code> with your project slug (e.g., &quot;ABC&quot;, &quot;VBC&quot;).</li>
                    <li>Update the API host to match your deployed Vercel domain.</li>
                    <li>Paste the snippet into your landing page HTML, inside <code className="text-violet-400">&lt;body&gt;</code>.</li>
                    <li>The form will automatically detect the source domain.</li>
                </ol>
            </div>
        </div>
    );
}
