interface HeaderProps {
  onPrint: () => void;
}

export function Header({ onPrint }: HeaderProps) {
  return (
    <header className="site-header">
      <div className="container">
        <div className="header-inner">
          <div className="brand">
            <div className="brand-seal" aria-hidden="true">
              <span>天</span>
              <span>命</span>
              <span>堂</span>
              <span>印</span>
            </div>
            <div>
              <h1 className="brand-title">天命堂</h1>
              <p className="brand-subtitle">四柱推命・金運ビジネス・東証全銘柄相性・姓名判断</p>
            </div>
          </div>
          <div className="header-actions no-print">
            <button type="button" className="btn btn--vermilion" onClick={onPrint}>
              鑑定書を印刷・PDF保存
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
