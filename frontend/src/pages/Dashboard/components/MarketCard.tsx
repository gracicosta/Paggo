import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { LuLightbulb } from 'react-icons/lu';
import { TbWorld } from 'react-icons/tb';
import { apiRequest, readAuthToken } from '../../../services/apiClient';
import { brl } from '../../../utils/format';
import { fade } from '../../../components/animations/fade';
import styles from '../Dashboard.module.css';
import { useLang, useT } from '../../../i18n';
import { dashMsg as dm } from '../../../i18n/messages/dashboard';

type Quote = { code: string; label: string; price: number; changePct: number };

/** Nome das moedas em inglês (o servidor manda "Dólar", "Euro", "Libra"). */
const QUOTE_EN: Record<string, string> = { USD: 'Dollar', EUR: 'Euro', GBP: 'Pound' };
type NewsItem = { kind: 'noticia' | 'dica'; title: string; url?: string };

/**
 * "Mercado hoje": cotações via Firecrawl (cache de 30 min no servidor) e uma notícia ou dica.
 * Se o servidor não responder, o cartão mostra uma dica fixa em vez de ficar vazio.
 */
export function MarketCard() {
  const t = useT();
  const lang = useLang();
  const [quotes, setQuotes] = useState<Quote[]>([]);
  // Manchetes de economia (Firecrawl) ou dicas locais quando o scraping falha
  const [news, setNews] = useState<{ items: NewsItem[]; source: string }>({ items: [], source: 'local' });
  useEffect(() => {
    if (!readAuthToken()) return;
    let active = true;
    apiRequest<{ quotes: Quote[] }>('/market/quotes')
      .then((res) => {
        if (active) setQuotes(res.quotes);
      })
      .catch(() => {});
    apiRequest<{ items: NewsItem[]; source: string }>('/market/news')
      .then((res) => {
        if (active) setNews(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  // A 1ª notícia/dica do servidor ou uma dica fixa (sem internet o cartão não fica vazio).
  // O servidor manda em português: em inglês fica a dica fixa do app.
  const tip: NewsItem = (lang === 'pt' ? news.items[0] : undefined) ?? {
    kind: 'dica',
    title: t(dm.defaultTip),
  };
  return (
    <motion.article {...fade(9)} className={`${styles.card} ${styles.listCard} ${styles.marketCard}`}>
      <header className={styles.cardHead}>
        <h3>
          <TbWorld size={16} aria-hidden="true" /> {t(dm.market)}
        </h3>
      </header>
      {quotes.length > 0 ? (
        <ul className={styles.quoteList}>
          {quotes.slice(0, 3).map((q) => (
            <li key={q.code}>
              <span>{lang === 'en' && q.code in QUOTE_EN ? QUOTE_EN[q.code] : q.label}</span>
              <b>{brl(q.price, 2)}</b>
              <small className={q.changePct >= 0 ? styles.textOk : styles.textWarn}>
                {q.changePct >= 0 ? '▲' : '▼'} {Math.abs(q.changePct).toFixed(1)}%
              </small>
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.empty}>{t(dm.noQuotes)}</p>
      )}
      <div className={styles.tipBox}>
        <LuLightbulb size={16} aria-hidden="true" />
        <span>
          <b>{t(tip.kind === 'noticia' ? dm.news : dm.tip)}</b>
          {tip.url ? (
            <a href={tip.url} target="_blank" rel="noreferrer">
              {tip.title}
            </a>
          ) : (
            tip.title
          )}
        </span>
      </div>
    </motion.article>
  );
}
