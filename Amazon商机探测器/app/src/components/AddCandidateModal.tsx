"use client";

import { useState } from "react";
import type { AppState, Candidate, Decision, Market } from "@/types";

const DECISIONS: Decision[] = ["值得继续看", "可以观察", "暂不优先"];

interface Props {
  onAdd: (candidate: Candidate) => void;
  onClose: () => void;
  existingSlugs: string[];
}

function toSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[\s\u4e00-\u9fff]+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "") || `product-${Date.now()}`;
}

export default function AddCandidateModal({ onAdd, onClose, existingSlugs }: Props) {
  const [name, setName] = useState("");
  const [market, setMarket] = useState<Market>("Saudi");
  const [source, setSource] = useState("");
  const [decision, setDecision] = useState<Decision>("可以观察");
  const [note, setNote] = useState("");
  const [nextStep, setNextStep] = useState("");
  const [verified, setVerified] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    let slug = toSlug(name);
    if (existingSlugs.includes(slug)) {
      slug = `${slug}-${Date.now()}`;
    }
    const now = new Date();
    const updatedAt = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    onAdd({
      slug,
      name: name.trim(),
      market,
      source: source.trim(),
      decision,
      inCompare: false,
      verified,
      note: note.trim(),
      nextStep: nextStep.trim(),
      updatedAt,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md">
        <div className="px-6 py-5 border-b border-zinc-100 flex items-center justify-between">
          <h2 className="font-semibold text-zinc-900">添加候选品</h2>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-zinc-600 text-xl leading-none"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
          <div>
            <label className="text-xs text-zinc-500 mb-1 block">品名 *</label>
            <input
              required
              className="w-full border border-zinc-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400"
              placeholder="例：木质桌面收纳架"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-zinc-500 mb-1 block">市场</label>
              <select
                className="w-full border border-zinc-200 rounded-lg px-3 py-2 text-sm"
                value={market}
                onChange={(e) => setMarket(e.target.value as Market)}
              >
                <option value="Saudi">🇸🇦 Saudi</option>
                <option value="UAE">🇦🇪 UAE</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-zinc-500 mb-1 block">决策</label>
              <select
                className="w-full border border-zinc-200 rounded-lg px-3 py-2 text-sm"
                value={decision}
                onChange={(e) => setDecision(e.target.value as Decision)}
              >
                {DECISIONS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs text-zinc-500 mb-1 block">来源</label>
            <input
              className="w-full border border-zinc-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-orange-400"
              placeholder="例：发现商机 / 关键词诊断"
              value={source}
              onChange={(e) => setSource(e.target.value)}
            />
          </div>

          <div>
            <label className="text-xs text-zinc-500 mb-1 block">分析笔记</label>
            <textarea
              className="w-full border border-zinc-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:border-orange-400"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          <div>
            <label className="text-xs text-zinc-500 mb-1 block">下一步</label>
            <textarea
              className="w-full border border-zinc-200 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:border-orange-400"
              rows={2}
              value={nextStep}
              onChange={(e) => setNextStep(e.target.value)}
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-zinc-600 cursor-pointer">
            <input
              type="checkbox"
              checked={verified}
              onChange={(e) => setVerified(e.target.checked)}
              className="w-4 h-4 rounded"
            />
            已核验
          </label>

          <div className="flex gap-2 justify-end pt-1">
            <button
              type="button"
              onClick={onClose}
              className="text-sm px-4 py-2 rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-50 transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              className="text-sm px-4 py-2 rounded-lg bg-orange-500 text-white hover:bg-orange-600 transition-colors font-medium"
            >
              添加
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
