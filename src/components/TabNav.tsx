export type TabId =
  | 'combined'
  | 'shichu'
  | 'biorhythm'
  | 'business'
  | 'seimei'
  | 'sns'
  | 'compatibility';

export const TABS: ReadonlyArray<{ id: TabId; label: string }> = [
  { id: 'combined', label: '総合鑑定' },
  { id: 'shichu', label: '四柱推命' },
  { id: 'biorhythm', label: '運気・バイオリズム' },
  { id: 'business', label: '金運・ビジネス' },
  { id: 'seimei', label: '姓名判断（本名）' },
  { id: 'sns', label: 'SNS命名・鑑定' },
  { id: 'compatibility', label: '相性診断' },
];

interface TabNavProps {
  activeTab: TabId;
  onChange: (tab: TabId) => void;
}

export function TabNav({ activeTab, onChange }: TabNavProps) {
  return (
    <nav className="tab-nav no-print" aria-label="鑑定メニュー">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={activeTab === tab.id}
          className={`tab-nav__btn ${activeTab === tab.id ? 'tab-nav__btn--active' : ''}`}
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </nav>
  );
}
