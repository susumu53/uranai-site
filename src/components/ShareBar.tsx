import { useEffect, useState } from 'react';

interface ShareBarProps {
  title: string;
  shareText: string;
  hashPath?: string;
}

const BASE_URL = 'https://susumu53.github.io/uranai-site/';

export function ShareBar({ title, shareText, hashPath = '' }: ShareBarProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const targetUrl = `${BASE_URL}${hashPath}`;
  const tweetHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    shareText
  )}&url=${encodeURIComponent(targetUrl)}`;

  const handleCopy = async () => {
    const fullText = `${shareText}\n${targetUrl}`;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
    } catch {
      // Clipboard API 非対応環境向けのフォールバック
      const el = document.createElement('textarea');
      el.value = fullText;
      el.setAttribute('readonly', '');
      el.style.position = 'fixed';
      el.style.left = '-9999px';
      document.body.appendChild(el);
      el.select();
      try {
        document.execCommand('copy');
        setCopied(true);
      } finally {
        document.body.removeChild(el);
      }
    }
  };

  return (
    <div className="share-bar no-print" role="region" aria-label={title}>
      <div className="share-bar__info">
        <strong className="share-bar__title">{title}</strong>
        <span className="share-bar__note">※ 生年月日や本名は含まれません</span>
      </div>
      <div className="share-bar__actions">
        <a
          className="btn btn--primary btn--sm"
          href={tweetHref}
          target="_blank"
          rel="noreferrer"
        >
          Xで結果をシェア
        </a>
        <button type="button" className="btn btn--ghost btn--sm" onClick={handleCopy}>
          {copied ? 'コピーしました！' : '結果テキストをコピー'}
        </button>
      </div>
    </div>
  );
}
