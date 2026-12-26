import React, { useEffect, useRef, useState } from 'react';
import {
  LuArrowLeft,
  LuCalendar,
  LuChevronDown,
  LuClock,
  LuFileText,
  LuLock,
  LuBot,
  LuMail,
  LuShield,
  LuTrash2,
  LuCheck,
} from 'react-icons/lu';
import logoOnDark from '../../assets/images/paggo-logo.png';
import logoOnLight from '../../assets/images/paggo-logo-escura.png';
import { AccessibilityBar } from '../Auth/AuthWidgets';
import { FONT_STEPS } from '../../constants/palettes';
import { seriesColor } from '../../utils/palette';
import { usePrefs } from '../../hooks/usePrefs';
import { STORAGE_KEYS, readText } from '../../services/storage';
import { readAuthToken } from '../../services/apiClient';
import { DOCS, LEGAL_UPDATED_AT, LEGAL_UPDATED_AT_EN, LEGAL_VERSION, SUMMARY, type LegalDoc } from './legalContent';
import { DOCS_EN, SUMMARY_EN } from './legalContent.en';
import { setLang, useLang, useT } from '../../i18n';
import { Rich } from '../../i18n/Rich';
import { legalMsg as lm } from '../../i18n/messages/legal';
import { LanguageLinks } from '../../components/ui/LanguageLinks';
import { legalHref, type LegalRoute } from './legalRoute';
import styles from './LegalPage.module.css';

interface LegalPageProps {
  route: LegalRoute;
  onSwitchDoc: (doc: LegalDoc) => void;
  onClose: () => void;
}

const OTHER: Record<LegalDoc, LegalDoc> = { termos: 'privacidade', privacidade: 'termos' };

/**
 * Página de Termos de Uso e Política de Privacidade (design opção B, "sem juridiquês").
 * Abre por cima da tela de origem (login, cadastro ou onboarding) sem desmontá-la,
 * então o "Voltar" devolve a pessoa exatamente onde estava, com o formulário preenchido.
 */
export const LegalPage: React.FC<LegalPageProps> = ({ route, onSwitchDoc, onClose }) => {
  const { doc, section } = route;
  const t = useT();
  const lang = useLang();
  // Em inglês, a tradução (quem vale é o texto em português)
  const docs = lang === 'en' ? DOCS_EN : DOCS;
  const summary = lang === 'en' ? SUMMARY_EN : SUMMARY;
  const updatedAt = lang === 'en' ? LEGAL_UPDATED_AT_EN : LEGAL_UPDATED_AT;
  const content = docs[doc];

  const [open, setOpen] = useState<Set<string>>(() => new Set([section ?? content.sections[0].id]));
  const titleRef = useRef<HTMLHeadingElement>(null);

  // Mesmas preferências de acessibilidade do resto do app (salvas e avisadas para a tela de origem).
  const { prefs: savedPrefs, updatePrefs } = usePrefs({ sync: 'broadcast' });
  // Aberto de dentro do app: começa no mesmo tema (claro/escuro) do painel, não no da tela de login.
  const [appDark] = useState(() => {
    const theme = readText(STORAGE_KEYS.dashboardTheme);
    return theme && readAuthToken() ? theme === 'dark' : null;
  });
  const [darkTouched, setDarkTouched] = useState(false);
  const prefs = appDark !== null && !darkTouched ? { ...savedPrefs, dark: appDark } : savedPrefs;

  // Ao abrir ou trocar de documento (App.tsx remonta a página com outra "key"):
  // rola até o tópico pedido e leva o foco ao título.
  useEffect(() => {
    requestAnimationFrame(() => {
      const target = section ? document.getElementById(`legal-${doc}-${section}`) : null;
      if (target) {
        target.scrollIntoView({ block: 'start' });
        target.querySelector('button')?.focus({ preventScroll: true });
      } else {
        window.scrollTo(0, 0);
        titleRef.current?.focus({ preventScroll: true });
      }
    });
  }, [doc, section]);

  // Título da aba: o documento aberto, no idioma escolhido
  useEffect(() => {
    document.title = `${docs[doc].label} · Paggo`;
  }, [docs, doc]);

  useEffect(() => () => void (document.title = 'Paggo'), []);

  // Esc volta para a tela anterior.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const toggle = (id: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const allOpen = open.size === content.sections.length;
  const toggleAll = () => setOpen(allOpen ? new Set() : new Set(content.sections.map((s) => s.id)));

  const goToSection = (id: string) => {
    setOpen((prev) => new Set(prev).add(id));
    requestAnimationFrame(() => {
      const el = document.getElementById(`legal-${doc}-${id}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      el?.querySelector('button')?.focus({ preventScroll: true });
    });
  };

  const className = [styles.legal, prefs.dark ? styles.dark : '', prefs.contrast ? styles.highContrast : '']
    .filter(Boolean)
    .join(' ');

  return (
    <div className={className} style={{ '--fs': FONT_STEPS[prefs.fontStep] } as React.CSSProperties}>
      <header className={styles.nav}>
        <div className={styles.navLeft}>
          <img src={prefs.dark ? logoOnDark : logoOnLight} alt="Paggo" className={styles.logo} />
          <nav className={styles.tabs} aria-label={t(lm.documents)}>
            <button type="button" className={styles.backLink} onClick={onClose}>
              <LuArrowLeft size={18} aria-hidden="true" /> {t(lm.back)}
            </button>
            <span className={styles.docTabs}>
              {(['termos', 'privacidade'] as LegalDoc[]).map((d) => (
                <a
                  key={d}
                  href={legalHref(d)}
                  className={`${styles.tab} ${d === doc ? styles.tabOn : ''}`}
                  aria-current={d === doc ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    if (d !== doc) onSwitchDoc(d);
                  }}
                >
                  {docs[d].label}
                </a>
              ))}
            </span>
          </nav>
        </div>
        <div className={styles.a11y}>
          <AccessibilityBar
            variant="inline"
            prefs={prefs}
            onChange={(p) => {
              // Mexeu no tema aqui: passa a valer o que a pessoa escolheu
              if (p.dark !== undefined) setDarkTouched(true);
              updatePrefs(p);
            }}
          />
        </div>
      </header>

      <main className={styles.page}>
        <section className={styles.hero} aria-labelledby="legal-title">
          <div className={styles.heroCopy}>
            <span className={styles.heroTag}>
              {doc === 'termos' ? <LuFileText aria-hidden="true" /> : <LuShield aria-hidden="true" />}
              {content.tag}
            </span>
            <h1 id="legal-title" ref={titleRef} tabIndex={-1} className={styles.heroTitle}>
              {content.title}
              <br />
              <em>{content.titleAccent}</em>
            </h1>
            <p className={styles.heroText}>{content.intro}</p>
            {lang === 'en' && (
              <p className={styles.translation}>
                <Rich msg={lm.translation} tags={{ b: (x) => <b>{x}</b> }} />{' '}
                <button type="button" lang="pt-BR" className={styles.translationBtn} onClick={() => setLang('pt')}>
                  {t(lm.readInPortuguese)}
                </button>
              </p>
            )}
            <div className={styles.heroMeta}>
              <span>
                <LuCalendar aria-hidden="true" /> {t(lm.updated, { date: updatedAt })}
              </span>
              <span>
                <LuClock aria-hidden="true" /> {content.readTime}
              </span>
            </div>
          </div>

          <div className={styles.art} aria-hidden="true">
            <div className={styles.shield}>
              {doc === 'termos' ? <LuFileText /> : <LuLock />}
            </div>
            {doc === 'privacidade' ? (
              <>
                <div className={`${styles.chip} ${styles.chip1}`}>
                  <i className={styles.chipOk}><LuCheck /></i>
                  <div>{t(lm.privacyChip1)}<small>{t(lm.privacyChip1Small)}</small></div>
                </div>
                <div className={`${styles.chip} ${styles.chip2}`}>
                  <i className={styles.chipInfo}><LuBot /></i>
                  <div>{t(lm.privacyChip2)}<small>{t(lm.privacyChip2Small)}</small></div>
                </div>
                <div className={`${styles.chip} ${styles.chip3}`}>
                  <i className={styles.chipDanger}><LuTrash2 /></i>
                  <div>{t(lm.privacyChip3)}<small>{t(lm.privacyChip3Small)}</small></div>
                </div>
              </>
            ) : (
              <>
                <div className={`${styles.chip} ${styles.chip1}`}>
                  <i className={styles.chipOk}><LuCheck /></i>
                  <div>{t(lm.termsChip1)}<small>{t(lm.termsChip1Small)}</small></div>
                </div>
                <div className={`${styles.chip} ${styles.chip2}`}>
                  <i className={styles.chipInfo}><LuBot /></i>
                  <div>{t(lm.termsChip2)}<small>{t(lm.termsChip2Small)}</small></div>
                </div>
                <div className={`${styles.chip} ${styles.chip3}`}>
                  <i className={styles.chipDanger}><LuTrash2 /></i>
                  <div>{t(lm.termsChip3)}<small>{t(lm.termsChip3Small)}</small></div>
                </div>
              </>
            )}
          </div>
        </section>

        <div className={styles.h2row}>
          <h2>{t(lm.summary)}</h2>
          <span>{t(lm.summaryText)}</span>
        </div>
        <ul className={styles.cards}>
          {summary[doc].map((c, i) => (
            <li
              key={c.title}
              className={styles.card}
              style={{ '--accent': seriesColor(prefs.palette, prefs.dark, i, c.color) } as React.CSSProperties}
            >
              <span className={styles.cardIcon} aria-hidden="true">
                <c.icon />
              </span>
              <h3>{c.title}</h3>
              <p>{c.text}</p>
              <div className={styles.cardTags}>
                {c.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            </li>
          ))}
        </ul>

        <div className={styles.h2row}>
          <h2>{t(lm.full)}</h2>
          <button type="button" className={styles.toggleAll} onClick={toggleAll}>
            {t(allOpen ? lm.closeAll : lm.openAll)}
          </button>
        </div>

        <div className={styles.split}>
          <div className={styles.accordion}>
            {content.sections.map((s, i) => {
              const isOpen = open.has(s.id);
              const panelId = `legal-${doc}-${s.id}-panel`;
              return (
                <section
                  key={`${doc}-${s.id}`}
                  id={`legal-${doc}-${s.id}`}
                  className={`${styles.item} ${isOpen ? styles.itemOpen : ''}`}
                >
                  <h3 className={styles.itemHeading}>
                    <button
                      type="button"
                      className={styles.itemBtn}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggle(s.id)}
                    >
                      <span className={styles.itemIcon} aria-hidden="true">
                        <s.icon />
                      </span>
                      <span className={styles.itemTitle}>
                        {i + 1}. {s.title}
                      </span>
                      <LuChevronDown className={styles.chev} aria-hidden="true" />
                    </button>
                  </h3>
                  <div id={panelId} className={styles.itemBody} hidden={!isOpen}>
                    {s.body}
                  </div>
                </section>
              );
            })}
          </div>

          <aside className={styles.side} aria-label={t(lm.onThisPage)}>
            <h3>{t(lm.onThisPage)}</h3>
            <ol className={styles.toc}>
              {content.sections.map((s, i) => (
                <li key={s.id}>
                  <a
                    href={legalHref(doc, s.id)}
                    onClick={(e) => {
                      e.preventDefault();
                      goToSection(s.id);
                    }}
                  >
                    {i + 1}. {s.title}
                  </a>
                </li>
              ))}
            </ol>
            <div className={styles.sideBox}>
              <p>
                {t(doc === 'termos' ? lm.askPrivacy : lm.askTerms)}
              </p>
              <button type="button" className={styles.ghostBtn} onClick={() => onSwitchDoc(OTHER[doc])}>
                {doc === 'termos' ? <LuShield aria-hidden="true" /> : <LuFileText aria-hidden="true" />}
                {t(doc === 'termos' ? lm.readPrivacy : lm.readTerms)}
              </button>
              <a
                className={styles.ghostBtn}
                href={doc === 'termos' ? 'mailto:contato@paggo.com.br' : 'mailto:privacidade@paggo.com.br'}
              >
                <LuMail aria-hidden="true" /> {t(doc === 'termos' ? lm.talkToUs : lm.talkToDpo)}
              </a>
            </div>
          </aside>
        </div>

        <footer className={styles.footer}>
          <button type="button" className={styles.primaryBtn} onClick={onClose}>
            <LuArrowLeft size={20} aria-hidden="true" /> {t(lm.backWhere)}
          </button>
          <p>{t(lm.footer, { version: LEGAL_VERSION, date: updatedAt })}</p>
          <LanguageLinks className={styles.footerLang} />
        </footer>
      </main>
    </div>
  );
};
