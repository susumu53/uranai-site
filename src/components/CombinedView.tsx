import { ELEMENT_INFO } from '../engine/shichu/constants';
import type { CombinedResult } from '../engine/combined/calculator';
import type { ShichuResult } from '../engine/shichu/calculator';
import type { SeimeiResult } from '../engine/seimei/calculator';
import { HankoBadge } from './HankoBadge';
import { ShareBar } from './ShareBar';

interface CombinedViewProps {
  combined: CombinedResult;
  shichu: ShichuResult;
  seimei: SeimeiResult | null;
  onJumpToSns: () => void;
  onJumpToShichu: () => void;
  onJumpToSeimei: () => void;
  onJumpToBusiness: () => void;
}

export function CombinedView({
  combined,
  shichu,
  seimei,
  onJumpToSns,
  onJumpToShichu,
  onJumpToSeimei,
  onJumpToBusiness,
}: CombinedViewProps) {
  const weakInfo = ELEMENT_INFO[combined.recommendedElement];

  return (
    <article className="kantei-frame">
      <div className="chapter-layout chapter-layout--vertical">
        <div className="vertical-title">
          <span className="vertical-title__text">総合鑑定書</span>
          <span className="vertical-title__sub">先天運 × 後天運</span>
        </div>

        <div>
          <div className="hero-certificate">
            <div>
              <p className="hero-eyebrow">
                {shichu.dayPillar.stem}（{shichu.dayMasterProfile.symbol}）生まれ ／{' '}
                {seimei ? `${seimei.surname} ${seimei.givenName}` : 'お名前未入力'}
              </p>
              <h2 className="hero-headline">{combined.headline}</h2>
            </div>
            <div className="score-seal-group">
              <div className="score-circle">
                <span className="score-circle__value">{combined.overallScore}</span>
                <span className="score-circle__label">総合評価</span>
              </div>
              <HankoBadge
                rank={combined.overallRank}
                size="lg"
                solid={combined.overallRank === '大吉'}
              />
            </div>
          </div>

          <div className="two-col" style={{ marginBottom: 18 }}>
            <div className="kantei-frame--subtle">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 8,
                }}
              >
                <h3 className="section-heading" style={{ marginBottom: 0 }}>
                  先天運（四柱推命）
                </h3>
                <button type="button" className="btn btn--ghost btn--sm no-print" onClick={onJumpToShichu}>
                  命式を見る
                </button>
              </div>
              <p style={{ fontSize: '0.93rem', color: 'var(--ink-secondary)' }}>
                {combined.innateSummary}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                <span className="pill">
                  日主：{shichu.dayPillar.stem}（{shichu.dayMasterProfile.element}）
                </span>
                <span
                  className={`pill ${
                    shichu.dayMasterStrength.level === '身旺'
                      ? 'pill--vermilion'
                      : shichu.dayMasterStrength.level === '身弱'
                      ? 'pill--indigo'
                      : 'pill--wood'
                  }`}
                >
                  {shichu.dayMasterStrength.level}
                </span>
                <span className="pill">中心星：{shichu.mainStar}</span>
                <span className="pill pill--indigo">
                  {shichu.threePillarMode ? '三柱鑑定' : '四柱鑑定'}
                </span>
              </div>
            </div>

            <div className="kantei-frame--subtle">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 8,
                }}
              >
                <h3 className="section-heading" style={{ marginBottom: 0 }}>
                  後天運（姓名判断）
                </h3>
                <button type="button" className="btn btn--ghost btn--sm no-print" onClick={onJumpToSeimei}>
                  五格を見る
                </button>
              </div>
              <p style={{ fontSize: '0.93rem', color: 'var(--ink-secondary)' }}>
                {combined.acquiredSummary}
              </p>
              {seimei && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                  <span className="pill">
                    人格：{seimei.fiveGrids.jinkaku.strokes}画（{seimei.fiveGrids.jinkaku.kaku.rank}）
                  </span>
                  <span className="pill">
                    総格：{seimei.fiveGrids.soukaku.strokes}画（{seimei.fiveGrids.soukaku.kaku.rank}）
                  </span>
                  <span className="pill">三才：{seimei.sansai.label}</span>
                </div>
              )}
            </div>
          </div>

          <div className="kantei-frame--tint" style={{ marginBottom: 18 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <h3 className="section-heading" style={{ marginBottom: 0 }}>
                先天運とお名前の調和診断
              </h3>
              <span className={`pill ${combined.nameComplementsWeakElement ? 'pill--wood' : 'pill--vermilion'}`}>
                {combined.nameComplementsWeakElement ? '不足五行を補完◎' : `開運五行「${combined.recommendedElement}」を意識`}
              </span>
            </div>
            <p style={{ fontSize: '0.94rem', color: 'var(--ink-secondary)' }}>
              {combined.synergySummary}
            </p>
          </div>

          <div className="kantei-frame--subtle">
            <h3 className="section-heading">開運の指針と行動アドバイス</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
              <span
                className="pill"
                style={{ color: weakInfo.color, borderColor: weakInfo.color, backgroundColor: weakInfo.bgColor }}
              >
                補う五行：{weakInfo.name}
              </span>
              <span className="pill">開運色：{combined.recommendedColor}</span>
              <span className="pill">吉方位：{combined.recommendedDirection}</span>
            </div>
            <ol className="action-list">
              {combined.actionItems.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ol>

            <div
              className="no-print"
              style={{
                marginTop: 16,
                paddingTop: 14,
                borderTop: '1px dashed var(--border-subtle)',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 10,
              }}
            >
              <span className="muted-note">
                不足五行「<strong>{combined.recommendedElement}</strong>」を活かしたSNS活動名・ハンドルネームを自動提案できます。
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <button type="button" className="btn btn--vermilion" onClick={onJumpToBusiness}>
                  金運・ビジネス鑑定を見る →
                </button>
                <button type="button" className="btn btn--primary" onClick={onJumpToSns}>
                  SNS命名・鑑定をひらく →
                </button>
              </div>
            </div>
          </div>

          <ShareBar
            title="総合鑑定の結果をシェア"
            shareText={`【天命堂】総合鑑定：日主「${shichu.dayPillar.stem}（${shichu.dayMasterProfile.element}・${shichu.dayMasterStrength.level}）」／中心星「${shichu.mainStar}」／総合評価${combined.overallScore}点（${combined.overallRank}） #天命堂 #四柱推命`}
          />
        </div>
      </div>
    </article>
  );
}
