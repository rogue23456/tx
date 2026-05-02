"use client";

import { useEffect, useState, useCallback } from "react";
import type { AppState, Candidate, Decision, Market } from "@/types";
import CandidateCard from "./CandidateCard";
import SettingsPanel from "./SettingsPanel";
import AddCandidateModal from "./AddCandidateModal";
import ComparePanel from "./ComparePanel";

const DECISIONS: Decision[] = ["值得继续看", "可以观察", "暂不优先"];
const MARKETS: { label: string; key: string }[] = [
  { label: "全部市场", key: "all" },
  { label: "🇸🇦 Saudi", key: "Saudi" },
  { label: "🇦🇪 UAE", key: "UAE" },
];

export default function Dashboard() {
  const [state, setState] = useState<AppState | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState<"pool" | "compare" | "settings">("pool");
  const [filterDecision, setFilterDecision] = useState<Decision | "all">("all");
  const [filterMarket, setFilterMarket] = useState<string>("all");
  const [filterVerified, setFilterVerified] = useState<"all" | "yes" | "no">("all");
  const [showAdd, setShowAdd] = useState(false);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);

  const fetchState = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/state");
    const data = await res.json();
    setState(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchState();
  }, [fetchState]);

  const saveState = useCallback(async (next: AppState) => {
    setSaving(true);
    await fetch("/api/state", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(next),
    });
    setState(next);
    setSaving(false);
  }, []);

  const updateCandidate = useCallback(
    (slug: string, patch: Partial<Candidate>) => {
      if (!state) return;
      const now = new Date();
      const updatedAt = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
      const next: AppState = {
        ...state,
        candidatePool: state.candidatePool.map((c) =>
          c.slug === slug ? { ...c, ...patch, updatedAt } : c
        ),
      };
      saveState(next);
    },
    [state, saveState]
  );

  const deleteCandidate = useCallback(
    (slug: string) => {
      if (!state) return;
      const next: AppState = {
        ...state,
        candidatePool: state.candidatePool.filter((c) => c.slug !== slug),
        compareByMarket: Object.fromEntries(
          Object.entries(state.compareByMarket).map(([k, v]) => [
            k,
            v.filter((s) => s !== slug),
          ])
        ),
      };
      saveState(next);
    },
    [state, saveState]
  );

  const addCandidate = useCallback(
    (candidate: Candidate) => {
      if (!state) return;
      const next: AppState = {
        ...state,
        candidatePool: [...state.candidatePool, candidate],
      };
      saveState(next);
      setShowAdd(false);
    },
    [state, saveState]
  );

  const toggleCompare = useCallback(
    (slug: string, marketKey: string) => {
      if (!state) return;
      const current = state.compareByMarket[marketKey] ?? [];
      const inList = current.includes(slug);
      const next: AppState = {
        ...state,
        compareByMarket: {
          ...state.compareByMarket,
          [marketKey]: inList
            ? current.filter((s) => s !== slug)
            : [...current, slug],
        },
      };
      saveState(next);
    },
    [state, saveState]
  );

  if (loading || !state) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-zinc-50">
        <div className="text-zinc-400 text-lg animate-pulse">加载中…</div>
      </div>
    );
  }

  const filtered = state.candidatePool.filter((c) => {
    if (filterDecision !== "all" && c.decision !== filterDecision) return false;
    if (filterMarket !== "all" && c.market !== filterMarket) return false;
    if (filterVerified === "yes" && !c.verified) return false;
    if (filterVerified === "no" && c.verified) return false;
    return true;
  });

  const decisionCount: Record<string, number> = {};
  DECISIONS.forEach((d) => {
    decisionCount[d] = state.candidatePool.filter((c) => c.decision === d).length;
  });

  return (
    <div className="min-h-screen bg-zinc-50 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-zinc-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center text-white font-bold text-sm">
              A
            </div>
            <div>
              <h1 className="text-base font-semibold text-zinc-900 leading-tight">Amazon 商机探测器</h1>
              <p className="text-xs text-zinc-400">
                {state.integration.mode === "mock" ? "🟡 Mock 模式" : "🟢 Live 模式"} · {state.candidatePool.length} 个候选品
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {saving && <span className="text-xs text-zinc-400 animate-pulse">保存中…</span>}
            <button
              onClick={() => setShowAdd(true)}
              className="bg-orange-500 hover:bg-orange-600 text-white text-sm px-4 py-2 rounded-lg transition-colors font-medium"
            >
              + 添加候选品
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="max-w-6xl mx-auto px-4 flex gap-1 pb-0">
          {(["pool", "compare", "settings"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                tab === t
                  ? "border-orange-500 text-orange-600"
                  : "border-transparent text-zinc-500 hover:text-zinc-700"
              }`}
            >
              {t === "pool" ? "候选池" : t === "compare" ? "对比视图" : "设置"}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {/* Summary cards */}
        {tab === "pool" && (
          <>
            <div className="grid grid-cols-3 gap-3 mb-6">
              {DECISIONS.map((d) => (
                <button
                  key={d}
                  onClick={() => setFilterDecision(filterDecision === d ? "all" : d)}
                  className={`rounded-xl p-4 text-left transition-all border ${
                    filterDecision === d
                      ? "bg-orange-50 border-orange-300"
                      : "bg-white border-zinc-200 hover:border-zinc-300"
                  }`}
                >
                  <div className="text-2xl font-bold text-zinc-900">{decisionCount[d]}</div>
                  <div
                    className={`text-sm font-medium mt-1 ${
                      d === "值得继续看"
                        ? "text-green-600"
                        : d === "可以观察"
                        ? "text-yellow-600"
                        : "text-zinc-400"
                    }`}
                  >
                    {d}
                  </div>
                </button>
              ))}
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-2 mb-5">
              {MARKETS.map((m) => (
                <button
                  key={m.key}
                  onClick={() => setFilterMarket(m.key)}
                  className={`text-sm px-3 py-1.5 rounded-full border transition-colors ${
                    filterMarket === m.key
                      ? "bg-zinc-800 text-white border-zinc-800"
                      : "bg-white text-zinc-600 border-zinc-200 hover:border-zinc-400"
                  }`}
                >
                  {m.label}
                </button>
              ))}
              <span className="w-px bg-zinc-200 mx-1" />
              {(["all", "yes", "no"] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setFilterVerified(v)}
                  className={`text-sm px-3 py-1.5 rounded-full border transition-colors ${
                    filterVerified === v
                      ? "bg-zinc-800 text-white border-zinc-800"
                      : "bg-white text-zinc-600 border-zinc-200 hover:border-zinc-400"
                  }`}
                >
                  {v === "all" ? "全部" : v === "yes" ? "✓ 已核验" : "○ 未核验"}
                </button>
              ))}
            </div>

            {/* Candidate list */}
            {filtered.length === 0 ? (
              <div className="bg-white rounded-xl border border-zinc-200 p-12 text-center text-zinc-400">
                没有符合筛选条件的候选品
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.map((c) => (
                  <CandidateCard
                    key={c.slug}
                    candidate={c}
                    isEditing={editingSlug === c.slug}
                    onEdit={() => setEditingSlug(c.slug)}
                    onCancelEdit={() => setEditingSlug(null)}
                    onUpdate={(patch) => {
                      updateCandidate(c.slug, patch);
                      setEditingSlug(null);
                    }}
                    onDelete={() => deleteCandidate(c.slug)}
                    onToggleCompare={(mk) => toggleCompare(c.slug, mk)}
                    compareByMarket={state.compareByMarket}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {tab === "compare" && (
          <ComparePanel
            state={state}
            onToggleCompare={toggleCompare}
          />
        )}

        {tab === "settings" && (
          <SettingsPanel
            state={state}
            onSave={(next) => saveState(next)}
          />
        )}
      </main>

      {showAdd && (
        <AddCandidateModal
          onAdd={addCandidate}
          onClose={() => setShowAdd(false)}
          existingSlugs={state.candidatePool.map((c) => c.slug)}
        />
      )}
    </div>
  );
}
