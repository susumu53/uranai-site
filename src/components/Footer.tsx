export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <p>
            <strong>プライバシーについて：</strong>
            ご入力いただいた生年月日・氏名・SNS名はすべてお使いのブラウザ内でのみ計算され、外部サーバーへ送信・保存されることは一切ありません。
          </p>
          <p>
            <strong>鑑定結果について：</strong>
            四柱推命・姓名判断は伝統的な東洋占術に基づき、自己理解や日々のヒントとしてお楽しみいただくためのものです。画数や節入りの扱いには流派差があるため、新字体／旧字体の切替や1文字ごとの手動画数補正をご利用いただけます。
          </p>
          <p>
            漢字画数データは{' '}
            <a
              href="https://www.edrdg.org/edrdg/licence.html"
              target="_blank"
              rel="noreferrer"
            >
              KANJIDIC2（Electronic Dictionary Research and Development Group / EDRDG）
            </a>{' '}
            の公開データ（CC BY-SA 4.0）をもとに作成しています（一部、人名用異体字を補完）。
          </p>
          <p>
            東証上場銘柄一覧データは{' '}
            <a
              href="https://www.jpx.co.jp/markets/statistics-equities/misc/01.html"
              target="_blank"
              rel="noreferrer"
            >
              日本取引所グループ（JPX）公式サイト
            </a>{' '}
            公開の「東証上場銘柄一覧」をもとに生成しています。株式相性機能は占術エンタメであり投資助言ではありません。
          </p>
        </div>
      </div>
    </footer>
  );
}
