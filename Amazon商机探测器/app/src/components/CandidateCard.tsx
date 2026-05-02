"use client";

import { useState } from "react";
import type { Candidate, Decision, Market } from "@/types";

const DECISIONS: Decision[] = ["值得继续看", "可以观察", "暂不优先"];
const MARKET_TO_KEY: Record<Market, string> = { Saudi: "sa", UAE: "ae" };

const DECISION_STYLE: Record<Decision, string> = {
  "值得继续看": "bg-green-100 text-green-700 border-green-200",
  "可以观察": "bg-yellow-100 text-yellow-700 border-yellow-200",
  "暂不优先": "bg-zinc-100 text-zinc-500 border-zinc-200",
};

interface Props {
  candidate: Candidate;
  isEditing: boolean;
  onEdit: () => void;
  onCancelEdit: () => void;
  onUpdate: (patch: Partial<Candidate>) => void;
  onDelete: () => void;
  onToggleCompare: (marketKey: string) => void;
  compareByMarket: Record<string, string[]>;
}

export default function CandidateCard({
  candidate: c,
  isEditing,
  onEdit,
  onCancelEdit,
  onUpdate,
  onDelete,
  onToggleCompare,
  compareByMarket,
}: Props) {
  const [draft, setDraft] = useState<Partial<Candidate>>({});
  const [confirmDelete, setConfirmDelete] = useState(false);

  const mk = MARKET_TO_KEY[c.market];
  const inCompareList = (compareByMarket[mk] ?? []).includes(c.slug);

  const startEdit = () => {
    setDraft({
      name: c.name,
      market: c.market,
      source: c.source,
      decision: c.decision,
      verified: c.verified,
      note: c.note,
      nextStep: c.nextStep,
    });
    onEdit();
  };

  const handleSave = () => {
    onUpdate(draft);
    setDraft({});
  };

  const handleCancel = () => {
    setDraft({});
    onCancelEdit();
  };

  if (isEditing) {
    return (
      <div className="bg-white rounded-xl border-2 border-orange-300 p-5 shadow-sm">
        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className="text-xs text-zinc-500 mb-1 block">品名</label>
            <input
              className="w-full border border-zinc-200 rounded-lg px-3 py-2 text-sm"
              value={draft.name ?? ""}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            />
          </div>
          <div>
            <label className="text-xs text-zinc-500 mb-1 block">来源</label>
            <input
              className="w-full border border-zinc-200 rounded-lg px-3 py-2 text-sm"
              value={draft.source ?? ""}
              onChange={(e) => setDraft({ ...draft, source: e.target.value })}
            />
          </div>
          <div>
            <label className="text-xs text-zinc-500 mb-1 block">市场</label>
            <select
              className="w-full border border-zinc-200 rounded-lg px-3 py-2 text-sm"
              value={draft.market ?? "Saudi"}
              onChange={(e) => setDraft({ ...draft, market: e.target.value as Market })}
            >
              <option value="Saudi">🇸🇦 Saudi</option>
              <option value="UAE">🇦🇪 UAE</option>
            </select>
          </div>
          <div>
            <label className="text-xs text-zinc-500 mb-1 block">决策</label>
            <select
              className="w-full border border-zinc-200 rounded-lg px-3 py-2 text-sm"
              value={draft.decision ?? c.decision}
              onChange={(e) => setDraft({ ...draft, decision: e.target.value as Decision })}
            >
              {DECISIONS.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="mb-3">
          <label className="text-xs text-zinc-500 mb-1 block">分析笔记</label>
          <textarea
            className="w-full border border-zinc-200 rounded-lg px-3 py-2 text-sm resize-none"
            rows={2}
            value={draft.note ?? ""}
            onChange={(e) => setDraft({ ...draft, note: e.target.value })}
          />
        </div>
        <div className="mb-3">
          <label className="text-xs text-zinc-500 mb-1 block">下一步</label>
          <textarea
            className="w-full border border-zinc-200 rounded-lg px-3 py-2 text-sm resize-none"
            rows={2}
            value={draft.nextStep ?? ""}
            onChange={(e) => setDraft({ ...draft, nextStep: e.target.value })}
          />
        </div>
        <div className="flex items-center gap-3 mb-3">
          <label className="flex items-center gap-2 text-sm text-zinc-600 cursor-pointer">
            <input
              type="checkbox"
              checked={draft.verified ?? c.verified}
              onChange={(e) => setDraft({ ...draft, verified: e.target.checked })}
              className="w-4 h-4 rounded"
            />
            已核验
          </label>
        </div>
        <div className="flex gap-2 justify-end">
          <button
            onClick={handleCancel}
            className="text-sm px-4 py-2 rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-50 transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleSave}
            className="text-sm px-4 py-2 rounded-lg bg-orange-500 text-white hover:bg-orange-600 transition-colors font-medium"
          >
            保存
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-zinc-200 p-5 hover:border-zinc-300 transition-colors">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <span className="font-semibold text-zinc-900 text-sm">{c.name}</span>
            <span
              className={`text-xs px-2 py-0.5 rounded-full border font-medium ${DECISION_STYLE[c.decision]}`}
            >
              {c.decision}
            </span>
            <span className="text-xs text-zinc-400 bg-zinc-50 border border-zinc-200 px-2 py-0.5 rounded-full">
              {c.market === "Saudi" ? "🇸🇦" : "🇦🇪"} {c.market}
            </span>
            {c.verified && (
              <span className="text-xs text-blue-600 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full">
                ✓ 已核验
              </span>
            )}
            <span className="text-xs text-zinc-400">{c.source}</span>
          </div>

          {c.note && (
            <p className="text-sm text-zinc-600 mb-1.5 leading-relaxed">{c.note}</p>
          )}
          {c.nextStep && (
            <p className="text-xs text-zinc-400 flex items-start gap-1">
              <span className="mt-0.5">→</span>
              <span>{c.nextStep}</span>
            </p>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => onToggleCompare(mk)}
            title={inCompareList ? "从对比中移除" : "加入对比"}
            className={`text-xs px-2.5 py-1.5 rounded-lg border transition-colors ${
              inCompareList
                ? "bg-blue-50 border-blue-300 text-blue-600"
                : "border-zinc-200 text-zinc-400 hover:border-zinc-400"
            }`}
          >
            {inCompareList ? "对比中" : "对比"}
          </button>
          <button
            onClick={startEdit}
            className="text-xs px-2.5 py-1.5 rounded-lg border border-zinc-200 text-zinc-500 hover:border-zinc-400 transition-colors"
          >
            编辑
          </button>
          {confirmDelete ? (
            <div className="flex items-center gap-1">
              <button
                onClick={() => onDelete()}
                className="text-xs px-2.5 py-1.5 rounded-lg bg-red-500 text-white hover:bg-red-600 transition-colors"
              >
                确认删除
              </button>
              <button
                onClick={() => setConfirmDelete(false)}
                className="text-xs px-2.5 py-1.5 rounded-lg border border-zinc-200 text-zinc-500 hover:bg-zinc-50 transition-colors"
              >
                取消
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirmDelete(true)}
              className="text-xs px-2.5 py-1.5 rounded-lg border border-zinc-200 text-zinc-400 hover:border-red-300 hover:text-red-500 transition-colors"
            >
              删除
            </button>
          )}
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-zinc-100 flex items-center justify-between">
        <div className="flex gap-2">
          {DECISIONS.map((d) => (
            <button
              key={d}
              onClick={() => onUpdate({ decision: d })}
              className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                c.decision === d
                  ? DECISION_STYLE[d]
                  : "border-zinc-200 text-zinc-400 hover:border-zinc-300"
              }`}
            >
              {d}
            </button>
          ))}
        </div>
        <span className="text-xs text-zinc-300">{c.updatedAt}</span>
      </div>
    </div>
  );
}
