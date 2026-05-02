"use client";

import { useState } from "react";
import type { AppState, Settings, Integration } from "@/types";

interface Props {
  state: AppState;
  onSave: (next: AppState) => void;
}

type NumericSettingsKey = {
  [K in keyof Settings]: Settings[K] extends number ? K : never;
}[keyof Settings];

const SETTINGS_FIELDS: { key: NumericSettingsKey; label: string; unit?: string }[] = [
  { key: "minimumPriceSar", label: "最低定价门槛", unit: "SAR" },
  { key: "trendThreshold", label: "趋势增长阈值", unit: "%" },
  { key: "reviewThreshold", label: "评价数阈值" },
  { key: "concentrationThreshold", label: "集中度阈值", unit: "%" },
  { key: "defaultSampleSize", label: "默认样本量" },
  { key: "defaultEvidenceCount", label: "默认证据条数" },
  { key: "googleRelatedLimit", label: "Google 关联词上限" },
  { key: "amazonRelatedLimit", label: "Amazon 关联词上限" },
  { key: "amazonRelatedDepth", label: "Amazon 关联词深度" },
  { key: "requestCapPerRun", label: "单次运行请求上限" },
];

export default function SettingsPanel({ state, onSave }: Props) {
  const [settings, setSettings] = useState<Settings>({ ...state.settings });
  const [integration, setIntegration] = useState<Integration>({ ...state.integration });
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    onSave({ ...state, settings, integration });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      {/* Integration */}
      <div className="bg-white rounded-xl border border-zinc-200 p-6">
        <h3 className="font-semibold text-zinc-900 mb-4">DataForSEO 集成</h3>
        <div className="space-y-4">
          <div>
            <label className="text-xs text-zinc-500 mb-1 block">模式</label>
            <div className="flex gap-3">
              {(["mock", "live"] as const).map((m) => (
                <label key={m} className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="radio"
                    name="mode"
                    value={m}
                    checked={integration.mode === m}
                    onChange={() => setIntegration({ ...integration, mode: m })}
                    className="w-4 h-4"
                  />
                  <span className={integration.mode === m ? "font-medium text-zinc-900" : "text-zinc-500"}>
                    {m === "mock" ? "🟡 Mock（测试）" : "🟢 Live（真实）"}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs text-zinc-500 mb-1 block">Base URL</label>
            <input
              className="w-full border border-zinc-200 rounded-lg px-3 py-2 text-sm font-mono"
              value={integration.dataforseoBaseUrl}
              onChange={(e) =>
                setIntegration({ ...integration, dataforseoBaseUrl: e.target.value })
              }
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-zinc-500 mb-1 block">Login</label>
              <input
                className="w-full border border-zinc-200 rounded-lg px-3 py-2 text-sm"
                type="email"
                placeholder="your@email.com"
                value={integration.dataforseoLogin}
                onChange={(e) =>
                  setIntegration({ ...integration, dataforseoLogin: e.target.value })
                }
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500 mb-1 block">Password</label>
              <input
                className="w-full border border-zinc-200 rounded-lg px-3 py-2 text-sm"
                type="password"
                placeholder="••••••••"
                value={integration.dataforseoPassword}
                onChange={(e) =>
                  setIntegration({ ...integration, dataforseoPassword: e.target.value })
                }
              />
            </div>
          </div>
        </div>
      </div>

      {/* Thresholds */}
      <div className="bg-white rounded-xl border border-zinc-200 p-6">
        <h3 className="font-semibold text-zinc-900 mb-4">分析参数</h3>
        <div className="grid grid-cols-2 gap-4">
          {SETTINGS_FIELDS.map(({ key, label, unit }) => (
            <div key={key}>
              <label className="text-xs text-zinc-500 mb-1 block">
                {label}{unit ? ` (${unit})` : ""}
              </label>
              <input
                type="number"
                className="w-full border border-zinc-200 rounded-lg px-3 py-2 text-sm"
                value={settings[key]}
                onChange={(e) =>
                  setSettings({ ...settings, [key]: Number(e.target.value) })
                }
              />
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          onClick={handleSave}
          className={`text-sm px-5 py-2.5 rounded-lg font-medium transition-colors ${
            saved
              ? "bg-green-500 text-white"
              : "bg-orange-500 hover:bg-orange-600 text-white"
          }`}
        >
          {saved ? "✓ 已保存" : "保存设置"}
        </button>
      </div>
    </div>
  );
}
