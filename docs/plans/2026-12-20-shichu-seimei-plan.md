# 四柱推命 × 姓名判断 × SNS命名・鑑定サイト Implementation Plan

> **For Antigravity:** REQUIRED WORKFLOW: Use `.agent/workflows/execute-plan.md` to execute this plan in single-flow mode.

**Goal:** GitHub Pages で完結動作する、伝統的・本格鑑定書風の「四柱推命 × 姓名判断 × SNS命名・鑑定 × 相性診断」静的Webアプリケーションを構築する。

**Architecture:** Vite + React + TypeScript による純フロントエンド構成。鑑定計算ロジックはすべて `src/engine/` 配下の純粋 TypeScript モジュールとしてUIから分離し、Vitest で TDD 検証を行う。漢字画数データは `@johnmorrisdotca/bushu`（EDRDG/KANJIDIC 由来）から抽出スクリプトで生成する。

**Tech Stack:** Vite, React, TypeScript, Vitest, GitHub Actions (GitHub Pages), Vanilla CSS（伝統的鑑定書デザインシステム）

---

### Task 1: Git初期化・ドキュメント整備
- `.gitignore`、`docs/plans/2026-12-20-shichu-seimei-design.md`、本計画書、`docs/plans/task.md` を作成してコミットする。

### Task 2: プロジェクト足場構築
- `package.json`、`tsconfig*.json`、`vite.config.ts` (`base: './'`)、`vitest.config.ts`、`index.html`、`.github/workflows/deploy.yml` を作成。
- `npm.cmd install`、テスト＆ビルド動作確認、コミット。

### Task 3: 漢字画数辞書生成 & 文字画数ユーティリティ（TDD）
- `scripts/generate-kanji-strokes.mjs` で `src/data/kanjiStrokes.json` を生成。
- `src/data/kyujitaiStrokes.ts`、`src/data/charStrokes.ts` を作成。
- `src/engine/seimei/strokes.test.ts`（RED → GREEN）と `src/engine/seimei/strokes.ts` を実装。

### Task 4: 四柱推命エンジン実装（TDD）
- `src/engine/shichu/shichu.test.ts`（RED → GREEN）。
- `src/engine/shichu/constants.ts`、`src/engine/shichu/solarTerms.ts`、`src/engine/shichu/calculator.ts` を実装。

### Task 5: 本名・姓名判断エンジン実装（TDD）
- `src/engine/seimei/seimei.test.ts`（RED → GREEN）。
- `src/data/kaku81.ts`（1〜81数霊完全収録）、`src/engine/seimei/calculator.ts` を実装。

### Task 6: 総合鑑定・相性診断エンジン実装（TDD）
- `src/engine/combined/combined.test.ts` / `calculator.ts`
- `src/engine/compatibility/compatibility.test.ts` / `calculator.ts`

### Task 7: SNS姓名判断 & SNS命名エンジン実装（TDD）
- `src/engine/sns/sns.test.ts`（RED → GREEN）。
- `src/data/snsVocab.ts`、`src/engine/sns/analyzer.ts`、`src/engine/sns/namer.ts` を実装。

### Task 8: 伝統的・本格鑑定書風デザインシステム & UIコンポーネント
- `src/styles/tokens.css`、`src/styles/global.css`
- `Header`, `InputPanel`, `TabNav`, `HankoBadge`, `FiveElementChart`, `CombinedView`, `ShichuView`, `SeimeiView`, `SnsView`, `CompatibilityView`, `Footer`, `App`

### Task 9: 総合検証 & README 整備
- `npm.cmd run test`、`npm.cmd run build`、ローカルプレビューでの実ブラウザ検証（PC・モバイル・コンソールエラー0件）、`README.md` 作成、最終コミット。
