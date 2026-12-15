"use client";

import React, { useMemo, useState } from "react";
import {
  Bookmark,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  Hash,
  KeyRound,
  Link2,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Trash2,
  User
} from "lucide-react";

export default function DashboardClient({ initialBriefs }) {
  const [briefs, setBriefs] = useState(initialBriefs);
  const [selectedId, setSelectedId] = useState(initialBriefs[0]?.id ?? "");
  const [urlInput, setUrlInput] = useState("");
  const [manualCaption, setManualCaption] = useState("");
  const [showManualFallback, setShowManualFallback] = useState(false);
  const [geminiKey, setGeminiKey] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("instabrief_gemini_key") || "";
    }
    return "";
  });
  const [showSettings, setShowSettings] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTag, setActiveTag] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);
  const [showRawCaption, setShowRawCaption] = useState(false);
  const [notesDraft, setNotesDraft] = useState({});
  const [savingNotes, setSavingNotes] = useState(false);

  const allTags = useMemo(() => {
    const counts = new Map();
    briefs.forEach((b) =>
      b.tags.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1))
    );
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12)
      .map(([tag]) => tag);
  }, [briefs]);

  const filteredBriefs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return briefs.filter((b) => {
      if (activeTag && !b.tags.includes(activeTag)) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.summary.toLowerCase().includes(q) ||
        b.creatorHandle.toLowerCase().includes(q) ||
        b.creatorName.toLowerCase().includes(q) ||
        b.tags.some((t) => t.toLowerCase().includes(q)) ||
        b.keyPoints.some((kp) => kp.toLowerCase().includes(q))
      );
    });
  }, [briefs, searchQuery, activeTag]);

  const selectedBrief = useMemo(
    () => briefs.find((b) => b.id === selectedId) ?? filteredBriefs[0] ?? null,
    [briefs, filteredBriefs, selectedId]
  );

  const stats = useMemo(() => {
    const creators = new Set(briefs.map((b) => b.creatorHandle)).size;
    const resources = briefs.reduce((acc, b) => acc + b.mentionedLinks.length, 0);
    const aiCount = briefs.filter((b) => b.aiEnhanced).length;
    return { total: briefs.length, creators, resources, aiCount };
  }, [briefs]);

  async function handleGenerate(e) {
    e.preventDefault();
    if (!urlInput.trim()) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: urlInput.trim(),
          manualCaption: showManualFallback ? manualCaption.trim() : undefined,
          geminiApiKey: geminiKey.trim() || undefined
        })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to generate brief.");
      }

      setBriefs(data.briefs);
      setSelectedId(data.brief.id);
      setUrlInput("");
      setManualCaption("");
      setShowManualFallback(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id) {
    try {
      const res = await fetch(`/api/briefs?id=${encodeURIComponent(id)}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (res.ok) {
        setBriefs(data.briefs);
        if (selectedId === id) {
          setSelectedId(data.briefs[0]?.id ?? "");
        }
      }
    } catch {
      // ignore
    }
  }

  async function handleSaveNotes(id) {
    const notes = notesDraft[id] ?? selectedBrief?.notes ?? "";
    setSavingNotes(true);
    try {
      const res = await fetch("/api/briefs", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, notes })
      });
      if (res.ok) {
        const data = await res.json();
        setBriefs((prev) => prev.map((b) => (b.id === id ? data.brief : b)));
      }
    } finally {
      setSavingNotes(false);
    }
  }

  function copyBriefMarkdown(brief) {
    const md = [
      `# ${brief.title}`,
      `**Creator:** ${brief.creatorName} (${brief.creatorHandle})`,
      `**URL:** ${brief.canonicalUrl}`,
      "",
      `## Summary`,
      brief.summary,
      "",
      `## Key Points`,
      ...brief.keyPoints.map((p) => `- ${p}`),
      ...(brief.mentionedLinks.length
        ? [
            "",
            `## Mentioned Resources`,
            ...brief.mentionedLinks.map(
              (l) => `- **${l.label}**${l.url ? `: ${l.url}` : ""}${l.context ? ` — ${l.context}` : ""}`
            )
          ]
        : [])
    ].join("\n");

    navigator.clipboard.writeText(md);
    setCopiedId(brief.id);
    setTimeout(() => setCopiedId(null), 1800);
  }

  async function handleDownloadReel(brief) {
    setDownloadingId(brief.id);
    setError(null);
    try {
      const params = new URLSearchParams({
        shortcode: brief.shortcode,
        reelUrl: brief.canonicalUrl
      });
      if (brief.videoUrl) {
        params.set("videoUrl", brief.videoUrl);
      }
      const res = await fetch(`/api/download?${params.toString()}`);
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Could not download video for this Reel.");
      }
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = `instabrief-${brief.shortcode}.mp4`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(blobUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Download failed.");
    } finally {
      setDownloadingId(null);
    }
  }

  function saveApiKey(val) {
    setGeminiKey(val);
    if (typeof window !== "undefined") {
      if (val.trim()) {
        localStorage.setItem("instabrief_gemini_key", val.trim());
      } else {
        localStorage.removeItem("instabrief_gemini_key");
      }
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-zinc-800/80 bg-zinc-950/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-fuchsia-500 via-rose-500 to-amber-500 shadow-lg shadow-fuchsia-500/20">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-base font-semibold tracking-tight text-white">InstaBrief</h1>
              <p className="text-xs text-zinc-400">Paste any Instagram Reel URL → Instant Brief & Dashboard</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowSettings((v) => !v)}
            className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              geminiKey
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                : "border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700"
            }`}
          >
            <KeyRound className="h-3.5 w-3.5" />
            {geminiKey ? "Gemini AI Active" : "Add Gemini Key"}
          </button>
        </div>

        {showSettings && (
          <div className="border-t border-zinc-800/80 bg-zinc-900/60 px-4 py-3 sm:px-6">
            <div className="mx-auto flex max-w-7xl flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-zinc-400">
                Optional: Add a Google Gemini API key for AI-written summaries & resource extraction. Without a key, InstaBrief uses built-in smart parsing.
              </p>
              <input
                type="password"
                value={geminiKey}
                onChange={(e) => saveApiKey(e.target.value)}
                placeholder="AIza... (stored locally in browser)"
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-fuchsia-500 focus:outline-none sm:w-80"
              />
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* URL Input Card */}
        <section className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4 shadow-xl sm:p-5">
          <form onSubmit={handleGenerate} className="space-y-3">
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <div className="relative flex-1">
                <Link2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  type="url"
                  required
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="Paste Instagram Reel or Post URL (e.g. https://www.instagram.com/reel/...)"
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 py-3 pl-10 pr-4 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-fuchsia-500 focus:outline-none focus:ring-1 focus:ring-fuchsia-500/40"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-fuchsia-600 to-rose-600 px-5 py-3 text-sm font-medium text-white shadow-lg shadow-fuchsia-600/20 transition hover:from-fuchsia-500 hover:to-rose-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating Brief...
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    Generate Brief
                  </>
                )}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
              <button
                type="button"
                onClick={() => setShowManualFallback((v) => !v)}
                className="inline-flex items-center gap-1 text-zinc-400 hover:text-zinc-200"
              >
                {showManualFallback ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                {showManualFallback ? "Hide manual caption input" : "Reel private or login-gated? Paste caption manually"}
              </button>
              <span>Extracts creator, summary, key points & mentioned tools</span>
            </div>

            {showManualFallback && (
              <textarea
                rows={3}
                value={manualCaption}
                onChange={(e) => setManualCaption(e.target.value)}
                placeholder="Paste the Reel caption or transcript here..."
                className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-fuchsia-500 focus:outline-none"
              />
            )}

            {error && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
                {error}
              </div>
            )}
          </form>
        </section>

        {/* Stats Strip */}
        <section className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 px-4 py-3">
            <p className="text-xs text-zinc-400">Saved Briefs</p>
            <p className="mt-1 text-xl font-semibold text-white">{stats.total}</p>
          </div>
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 px-4 py-3">
            <p className="text-xs text-zinc-400">Creators</p>
            <p className="mt-1 text-xl font-semibold text-white">{stats.creators}</p>
          </div>
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 px-4 py-3">
            <p className="text-xs text-zinc-400">Extracted Links / Tools</p>
            <p className="mt-1 text-xl font-semibold text-white">{stats.resources}</p>
          </div>
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 px-4 py-3">
            <p className="text-xs text-zinc-400">AI Summaries</p>
            <p className="mt-1 text-xl font-semibold text-white">{stats.aiCount}</p>
          </div>
        </section>

        {/* Search & Tag Filters */}
        <section className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search briefs, creators, tools..."
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 py-2 pl-9 pr-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-600 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTag(null)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                activeTag === null
                  ? "bg-zinc-100 text-zinc-950"
                  : "bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
              }`}
            >
              All
            </button>
            {allTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setActiveTag(activeTag === tag ? null : tag)}
                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  activeTag === tag
                    ? "bg-fuchsia-500/20 text-fuchsia-300 ring-1 ring-fuchsia-500/40"
                    : "bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
                }`}
              >
                <Hash className="h-3 w-3" />
                {tag}
              </button>
            ))}
          </div>
        </section>

        {/* Split Dashboard: List + Detail View */}
        <section className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left: Briefs Feed */}
          <div className="space-y-2.5 lg:col-span-5">
            {filteredBriefs.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/30 p-8 text-center">
                <Bookmark className="mx-auto h-7 w-7 text-zinc-600" />
                <p className="mt-2 text-sm font-medium text-zinc-300">No matching briefs</p>
                <p className="mt-1 text-xs text-zinc-500">
                  Paste an Instagram Reel URL above to create your first brief.
                </p>
              </div>
            ) : (
              filteredBriefs.map((brief) => {
                const isSelected = selectedBrief?.id === brief.id;
                return (
                  <button
                    key={brief.id}
                    type="button"
                    onClick={() => setSelectedId(brief.id)}
                    className={`w-full rounded-2xl border p-4 text-left transition ${
                      isSelected
                        ? "border-fuchsia-500/50 bg-zinc-900 shadow-lg shadow-fuchsia-500/5"
                        : "border-zinc-800/80 bg-zinc-900/40 hover:border-zinc-700 hover:bg-zinc-900/70"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-fuchsia-400">
                        <User className="h-3.5 w-3.5" />
                        {brief.creatorHandle}
                      </span>
                      <span className="text-[11px] text-zinc-500">
                        {new Date(brief.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <h3 className="mt-1.5 line-clamp-2 text-sm font-semibold text-white">
                      {brief.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                      {brief.summary}
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-1.5">
                      {brief.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-zinc-800/90 px-2 py-0.5 text-[11px] text-zinc-300"
                        >
                          #{tag}
                        </span>
                      ))}
                      {brief.mentionedLinks.length > 0 && (
                        <span className="ml-auto text-[11px] text-zinc-500">
                          {brief.mentionedLinks.length} resources
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Right: Selected Brief Detail */}
          <div className="lg:col-span-7">
            {selectedBrief ? (
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-zinc-800 pb-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-medium text-fuchsia-400">{selectedBrief.creatorHandle}</span>
                      <span className="text-zinc-600">•</span>
                      <span className="text-zinc-400">{selectedBrief.creatorName}</span>
                      {selectedBrief.aiEnhanced && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                          <Sparkles className="h-3 w-3" />
                          AI Brief
                        </span>
                      )}
                    </div>
                    <h2 className="text-lg font-semibold tracking-tight text-white">
                      {selectedBrief.title}
                    </h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleDownloadReel(selectedBrief)}
                      disabled={downloadingId === selectedBrief.id}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-fuchsia-500/40 bg-fuchsia-500/15 px-3 py-1.5 text-xs font-medium text-fuchsia-200 transition hover:bg-fuchsia-500/25 disabled:opacity-60"
                    >
                      {downloadingId === selectedBrief.id ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          Downloading...
                        </>
                      ) : (
                        <>
                          <Download className="h-3.5 w-3.5" />
                          Download MP4
                        </>
                      )}
                    </button>
                    <a
                      href={selectedBrief.canonicalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-zinc-500"
                    >
                      Open Reel
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => copyBriefMarkdown(selectedBrief)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-zinc-500"
                    >
                      {copiedId === selectedBrief.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy MD
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(selectedBrief.id)}
                      title="Delete brief"
                      className="inline-flex items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950 p-1.5 text-zinc-400 transition hover:border-rose-500/40 hover:text-rose-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Summary */}
                <div className="mt-4">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Summary
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-200">
                    {selectedBrief.summary}
                  </p>
                </div>

                {/* Key Points */}
                {selectedBrief.keyPoints.length > 0 && (
                  <div className="mt-5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                      Key Takeaways
                    </h3>
                    <ul className="mt-2 space-y-2">
                      {selectedBrief.keyPoints.map((point, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 rounded-xl border border-zinc-800/80 bg-zinc-950/60 px-3.5 py-2.5 text-xs leading-relaxed text-zinc-200"
                        >
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-fuchsia-500/15 text-[11px] font-semibold text-fuchsia-300">
                            {idx + 1}
                          </span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Mentioned Links & Resources */}
                {selectedBrief.mentionedLinks.length > 0 && (
                  <div className="mt-5">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                      Mentioned Tools & Links
                    </h3>
                    <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {selectedBrief.mentionedLinks.map((res, idx) => {
                        const targetHref =
                          res.url ||
                          `https://www.google.com/search?q=${encodeURIComponent(`${res.label} github`)}`;
                        return (
                          <a
                            key={idx}
                            href={targetHref}
                            target="_blank"
                            rel="noreferrer"
                            className="group flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950/70 px-3.5 py-2.5 transition hover:border-fuchsia-500/40"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-zinc-100 group-hover:text-fuchsia-300">
                                {res.label}
                              </p>
                              {res.context && (
                                <p className="truncate text-[11px] text-zinc-500">{res.context}</p>
                              )}
                            </div>
                            <ExternalLink className="ml-2 h-3.5 w-3.5 shrink-0 text-zinc-500 group-hover:text-fuchsia-400" />
                          </a>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Personal Notes */}
                <div className="mt-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                      Your Notes
                    </h3>
                    <button
                      type="button"
                      onClick={() => handleSaveNotes(selectedBrief.id)}
                      disabled={savingNotes}
                      className="text-xs font-medium text-fuchsia-400 hover:text-fuchsia-300 disabled:opacity-50"
                    >
                      {savingNotes ? "Saving..." : "Save Notes"}
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={notesDraft[selectedBrief.id] ?? selectedBrief.notes ?? ""}
                    onChange={(e) =>
                      setNotesDraft((prev) => ({ ...prev, [selectedBrief.id]: e.target.value }))
                    }
                    placeholder="Add action items or reminders for this Reel..."
                    className="mt-1.5 w-full rounded-xl border border-zinc-800 bg-zinc-950 p-3 text-xs text-zinc-200 placeholder:text-zinc-600 focus:border-fuchsia-500 focus:outline-none"
                  />
                </div>

                {/* Raw Caption Collapsible */}
                <div className="mt-4 border-t border-zinc-800 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowRawCaption((v) => !v)}
                    className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200"
                  >
                    {showRawCaption ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                    {showRawCaption ? "Hide raw caption" : "Show raw extracted caption"}
                  </button>
                  {showRawCaption && (
                    <pre className="mt-2 whitespace-pre-wrap rounded-xl border border-zinc-800 bg-zinc-950 p-3 font-sans text-xs leading-relaxed text-zinc-400">
                      {selectedBrief.rawCaption}
                    </pre>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex h-full min-h-[320px] items-center justify-center rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/20 p-8 text-center">
                <div>
                  <Sparkles className="mx-auto h-8 w-8 text-zinc-600" />
                  <p className="mt-2 text-sm font-medium text-zinc-300">Select a brief or paste a URL</p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Your generated summaries and extracted links will appear here.
                  </p>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
