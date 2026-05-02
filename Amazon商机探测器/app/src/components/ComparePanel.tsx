"use client";

import type { AppState, Candidate } from "@/types";

const MARKET_KEYS = [
  { key: "sa", label: "🇸🇦 Saudi Arabia" },
  { key: "ae", label: "🇦🇪 UAE" },
];

const DECISION_STYLE: Record<string, string> = {
  "值得继续看": "text-green-600",
  "可以观察": "text-yellow-600",
  "暂不优先": "text-zinc-400",
};

interface Props {
  state: AppState;
  onToggleCompare: (slug: string, marketKey: string) => void;
}

export default function ComparePanel({ state, onToggleCompare }: Props) {
  return (
    <div className="space-y-8">
      {MARKET_KEYS.map(({ key, label }) => {
        const slugs = state.compareByMarket[key] ?? [];
        const candidates = slugs
          .map((s) => state.candidatePool.find((c) => c.slug === s))
          .filter(Boolean) as Candidate[];

        const pool = state.candidatePool.filter(
          (c) => (key === "sa" ? c.market === "Saudi" : c.market === "UAE")
        );

        return (
          <div key={key} className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-zinc-100 flex items-center justify-between">
              <h2 className="font-semibold text-zinc-900">{label} 对比视图</h2>
              <span className="text-xs text-zinc-400">{candidates.length} 个对比中</span>
            </div>

            {candidates.length === 0 ? (
              <div className="p-8 text-center text-zinc-400 text-sm">
                暂无对比项 — 在候选池中点击「对比」按钮加入
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-zinc-50 border-b border-zinc-100">
                      <th className="text-left px-5 py-3 text-xs text-zinc-500 font-medium w-40">属性</th>
                      {candidates.map((c) => (
                        <th key={c.slug} className="text-left px-5 py-3 text-xs text-zinc-500 font-medium min-w-48">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-zinc-800 text-sm">{c.name}</span>
                            <button
                              onClick={() => onToggleCompare(c.slug, key)}
                              className="text-zinc-300 hover:text-red-400 transition-colors ml-2"
                              title="从对比中移除"
                            >
                              ×
                            </button>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-zinc-100">
                      <td className="px-5 py-3 text-zinc-500 text-xs">决策</td>
                      {candidates.map((c) => (
                        <td key={c.slug} className={`px-5 py-3 font-medium ${DECISION_STYLE[c.decision]}`}>
                          {c.decision}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-b border-zinc-100">
                      <td className="px-5 py-3 text-zinc-500 text-xs">来源</td>
                      {candidates.map((c) => (
                        <td key={c.slug} className="px-5 py-3 text-zinc-600">{c.source || "—"}</td>
                      ))}
                    </tr>
                    <tr className="border-b border-zinc-100">
                      <td className="px-5 py-3 text-zinc-500 text-xs">已核验</td>
                      {candidates.map((c) => (
                        <td key={c.slug} className="px-5 py-3">
                          {c.verified ? (
                            <span className="text-blue-600 font-medium">✓ 是</span>
                          ) : (
                            <span className="text-zinc-400">○ 否</span>
                          )}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-b border-zinc-100">
                      <td className="px-5 py-3 text-zinc-500 text-xs align-top">分析笔记</td>
                      {candidates.map((c) => (
                        <td key={c.slug} className="px-5 py-3 text-zinc-600 leading-relaxed">{c.note || "—"}</td>
                      ))}
                    </tr>
                    <tr>
                      <td className="px-5 py-3 text-zinc-500 text-xs align-top">下一步</td>
                      {candidates.map((c) => (
                        <td key={c.slug} className="px-5 py-3 text-zinc-600 leading-relaxed">{c.nextStep || "—"}</td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            )}

            {/* Pool picker */}
            <div className="px-5 py-3 border-t border-zinc-100 bg-zinc-50">
              <p className="text-xs text-zinc-400 mb-2">从{label}候选池快速添加：</p>
              <div className="flex flex-wrap gap-2">
                {pool.map((c) => {
                  const inList = slugs.includes(c.slug);
                  return (
                    <button
                      key={c.slug}
                      onClick={() => onToggleCompare(c.slug, key)}
                      className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                        inList
                          ? "bg-blue-50 border-blue-300 text-blue-600"
                          : "bg-white border-zinc-200 text-zinc-600 hover:border-zinc-400"
                      }`}
                    >
                      {inList ? "✓ " : ""}{c.name}
                    </button>
                  );
                })}
                {pool.length === 0 && (
                  <span className="text-xs text-zinc-300">该市场暂无候选品</span>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
