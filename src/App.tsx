import { useEffect, useMemo, useState } from 'react';
import { calculateShichu } from './engine/shichu/calculator';
import { calculateSeimei } from './engine/seimei/calculator';
import { calculateCombined } from './engine/combined/calculator';
import type { KanjiMode } from './engine/seimei/strokes';
import { Header } from './components/Header';
import { InputPanel, validateBirthDate, type PersonFormState } from './components/InputPanel';
import { TabNav, TABS, type TabId } from './components/TabNav';
import { CombinedView } from './components/CombinedView';
import { ShichuView } from './components/ShichuView';
import { BiorhythmView } from './components/BiorhythmView';
import { BusinessView } from './components/BusinessView';
import { SeimeiView } from './components/SeimeiView';
import { SnsView } from './components/SnsView';
import { CompatibilityView } from './components/CompatibilityView';
import { Footer } from './components/Footer';

const VALID_TABS = new Set<TabId>(TABS.map((t) => t.id));

function readTabFromHash(): TabId {
  if (typeof window === 'undefined') return 'combined';
  const raw = window.location.hash.replace('#', '') as TabId;
  return VALID_TABS.has(raw) ? raw : 'combined';
}

const INITIAL_FORM: PersonFormState = {
  year: '1995',
  month: '8',
  day: '15',
  hour: '10',
  minute: '30',
  unknownTime: false,
  gender: 'female',
  surname: '山田',
  givenName: '花子',
};

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>(readTabFromHash);
  const [form, setForm] = useState<PersonFormState>(INITIAL_FORM);
  const [kanjiMode, setKanjiMode] = useState<KanjiMode>('shinjitai');
  const [surnameOverrides, setSurnameOverrides] = useState<Record<number, number>>({});
  const [givenOverrides, setGivenOverrides] = useState<Record<number, number>>({});

  // URLハッシュとタブ状態を双方向同期（GitHub Pagesでのリロード404対策）
  useEffect(() => {
    const onHashChange = () => setActiveTab(readTabFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const changeTab = (tab: TabId) => {
    setActiveTab(tab);
    window.location.hash = tab;
  };

  const handleFormChange = (next: PersonFormState) => {
    if (next.surname !== form.surname) {
      setSurnameOverrides({});
    }
    if (next.givenName !== form.givenName) {
      setGivenOverrides({});
    }
    setForm(next);
  };

  const handleKanjiModeChange = (mode: KanjiMode) => {
    setKanjiMode(mode);
    setSurnameOverrides({});
    setGivenOverrides({});
  };

  const dateError = validateBirthDate(form.year, form.month, form.day);

  const shichu = useMemo(() => {
    if (dateError) return null;
    const h = Number(form.hour);
    const m = Number(form.minute);
    return calculateShichu({
      year: Number(form.year),
      month: Number(form.month),
      day: Number(form.day),
      hour: form.unknownTime || Number.isNaN(h) ? null : Math.max(0, Math.min(23, h)),
      minute: form.unknownTime || Number.isNaN(m) ? 0 : Math.max(0, Math.min(59, m)),
      gender: form.gender,
    });
  }, [form, dateError]);

  const seimei = useMemo(() => {
    if (!form.surname.trim() || !form.givenName.trim()) return null;
    return calculateSeimei({
      surname: form.surname,
      givenName: form.givenName,
      mode: kanjiMode,
      surnameOverrides,
      givenOverrides,
    });
  }, [form.surname, form.givenName, kanjiMode, surnameOverrides, givenOverrides]);

  const combined = useMemo(() => {
    if (!shichu || !seimei) return null;
    return calculateCombined(shichu, seimei);
  }, [shichu, seimei]);

  const primaryLabel =
    form.surname.trim() || form.givenName.trim()
      ? `${form.surname} ${form.givenName}`.trim()
      : 'あなた';

  return (
    <div className="app-shell">
      <Header onPrint={() => window.print()} />

      <main className="main-content">
        <div className="container">
          <InputPanel
            form={form}
            kanjiMode={kanjiMode}
            dateError={dateError}
            onChange={handleFormChange}
            onKanjiModeChange={handleKanjiModeChange}
          />

          <TabNav activeTab={activeTab} onChange={changeTab} />

          {!shichu && (
            <div className="kantei-frame">
              <div className="validation-error" role="alert">
                正しい生年月日（1900〜2100年）をご入力いただくと鑑定結果が表示されます。
              </div>
            </div>
          )}

          {shichu && activeTab === 'combined' && (
            combined ? (
              <CombinedView
                combined={combined}
                shichu={shichu}
                seimei={seimei}
                onJumpToSns={() => changeTab('sns')}
                onJumpToShichu={() => changeTab('shichu')}
                onJumpToSeimei={() => changeTab('seimei')}
                onJumpToBusiness={() => changeTab('business')}
              />
            ) : (
              <article className="kantei-frame">
                <div className="notice-banner">
                  本名（姓・名）を両方ご入力いただくと、四柱推命と姓名判断を掛け合わせた「総合鑑定書」が表示されます。
                  四柱推命のみご覧になりたい場合は「四柱推命」タブをお選びください。
                </div>
              </article>
            )
          )}

          {shichu && activeTab === 'shichu' && <ShichuView shichu={shichu} />}

          {shichu && activeTab === 'biorhythm' && <BiorhythmView shichu={shichu} />}

          {shichu && activeTab === 'business' && (
            <BusinessView shichu={shichu} seimei={seimei} kanjiMode={kanjiMode} />
          )}

          {activeTab === 'seimei' && (
            <SeimeiView
              seimei={seimei}
              kanjiMode={kanjiMode}
              surnameOverrides={surnameOverrides}
              givenOverrides={givenOverrides}
              onKanjiModeChange={handleKanjiModeChange}
              onOverrideSurname={(idx, val) => {
                setSurnameOverrides((prev) => {
                  const next = { ...prev };
                  if (val === null) delete next[idx];
                  else next[idx] = val;
                  return next;
                });
              }}
              onOverrideGiven={(idx, val) => {
                setGivenOverrides((prev) => {
                  const next = { ...prev };
                  if (val === null) delete next[idx];
                  else next[idx] = val;
                  return next;
                });
              }}
              onResetOverrides={() => {
                setSurnameOverrides({});
                setGivenOverrides({});
              }}
            />
          )}

          {shichu && activeTab === 'sns' && <SnsView shichu={shichu} kanjiMode={kanjiMode} />}

          {shichu && activeTab === 'compatibility' && (
            <CompatibilityView
              primaryShichu={shichu}
              primarySeimei={seimei}
              primaryLabel={primaryLabel}
              kanjiMode={kanjiMode}
            />
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
