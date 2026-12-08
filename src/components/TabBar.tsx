import { Binary, Braces, Link2, Network } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { TabId } from '../types';

interface TabDefinition {
  id: TabId;
  label: string;
  hint: string;
  icon: LucideIcon;
}

const TABS: TabDefinition[] = [
  { id: 'packet', label: '패킷 Hex 정제', hint: 'Wireshark / tcpdump', icon: Network },
  { id: 'url', label: 'URL / 한글 인코딩', hint: 'UTF-8 / EUC-KR', icon: Link2 },
  { id: 'base64', label: 'Base64', hint: 'URL-Safe / 패딩 보정', icon: Binary },
  { id: 'codec', label: 'Hex / CharCode', hint: '정적 파서', icon: Braces },
];

interface TabBarProps {
  activeTab: TabId;
  onChange: (tab: TabId) => void;
}

export function TabBar({ activeTab, onChange }: TabBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="디코딩 엔진 선택">
      {TABS.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={
              isActive
                ? 'flex items-center gap-2 rounded-lg bg-cyan-600 px-3 py-2 text-xs font-semibold text-white shadow-sm sm:text-sm'
                : 'flex items-center gap-2 rounded-lg border border-slate-700/70 bg-soc-card px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-slate-800 sm:text-sm'
            }
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            <span>{tab.label}</span>
            <span className="hidden font-mono text-[10px] opacity-60 xl:inline">{tab.hint}</span>
          </button>
        );
      })}
    </div>
  );
}
