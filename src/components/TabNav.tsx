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

const ROW_TOP = TABS.slice(0, 4);
const ROW_BOTTOM = TABS.slice(4);

interface TabNavProps {
  activeTab: TabId;
  onChange: (tab: TabId) => void;
}

export function TabNav({ activeTab, onChange }: TabNavProps) {
  const renderButton = (tab: (typeof TABS)[number]) => (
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
  );

  return (
    <nav className="tab-nav no-print" aria-label="鑑定メニュー">
      <div className="tab-nav__row tab-nav__row--4">{ROW_TOP.map(renderButton)}</div>
      <div className="tab-nav__row tab-nav__row--3">{ROW_BOTTOM.map(renderButton)}</div>
    </nav>
  );
}
