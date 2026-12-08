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
  { id: 'packet', label: '패킷 Hex', hint: 'wireshark / tcpdump', icon: Network },
  { id: 'url', label: 'URL / 한글', hint: 'utf-8 / euc-kr', icon: Link2 },
  { id: 'base64', label: 'Base64', hint: 'url-safe / padding', icon: Binary },
  { id: 'codec', label: 'Hex / CharCode', hint: 'static parser', icon: Braces },
];

interface TabBarProps {
  activeTab: TabId;
  onChange: (tab: TabId) => void;
}

export function TabBar({ activeTab, onChange }: TabBarProps) {
  return (
    <div
      className="flex flex-wrap items-center gap-x-5 gap-y-1"
      role="tablist"
      aria-label="디코딩 엔진 선택"
    >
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
                ? 'flex items-center gap-1.5 border-b-2 border-teal-700 px-0.5 py-2 text-xs font-semibold text-slate-900'
                : 'flex items-center gap-1.5 border-b-2 border-transparent px-0.5 py-2 text-xs font-medium text-slate-500 transition hover:text-slate-800'
            }
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{tab.label}</span>
            <span className="hidden font-mono text-[10px] font-normal text-slate-500 xl:inline">
              {tab.hint}
            </span>
          </button>
        );
      })}
    </div>
  );
}
