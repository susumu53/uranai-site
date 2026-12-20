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

const FEATURED_TAB = TABS.find((t) => t.id === 'business')!;
const STANDARD_TABS = TABS.filter((t) => t.id !== 'business');

interface TabNavProps {
  activeTab: TabId;
  onChange: (tab: TabId) => void;
}

export function TabNav({ activeTab, onChange }: TabNavProps) {
  const isFeaturedActive = activeTab === FEATURED_TAB.id;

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
      <div className="tab-nav__row tab-nav__row--featured">
        <button
          key={FEATURED_TAB.id}
          type="button"
          role="tab"
          aria-selected={isFeaturedActive}
          className={`tab-nav__btn tab-nav__btn--featured ${
            isFeaturedActive ? 'tab-nav__btn--active' : ''
          }`}
          onClick={() => onChange(FEATURED_TAB.id)}
        >
          <span className="tab-nav__featured-badge">特化鑑定</span>
          <span className="tab-nav__featured-title">{FEATURED_TAB.label}</span>
          <span className="tab-nav__featured-sub">
            財の五行・攻め時守り時・東証全上場3,696社 相性銘柄
          </span>
        </button>
      </div>
      <div className="tab-nav__row tab-nav__row--grid6">{STANDARD_TABS.map(renderButton)}</div>
    </nav>
  );
}
