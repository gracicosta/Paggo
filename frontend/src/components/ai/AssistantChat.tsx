import { useEffect, useRef, useState } from 'react';
import { LuBot, LuPlus, LuSend, LuSparkles, LuTarget, LuX } from 'react-icons/lu';
import { sendChat, type AiUiContext, type ChatAction, type ChatMsg } from '../../services/aiService';
import { brl } from '../../utils/format';
import styles from './Ai.module.css';
import { tr, useT } from '../../i18n';
import { aiLocalMsg, chatMsg as cm } from '../../i18n/messages/assistant';

interface Msg extends ChatMsg {
  actions?: ChatAction[];
}

interface Props {
  /** Recorte dos dados da tela para as respostas locais (sem API). */
  ui: AiUiContext;
  /** deposit-goal: guarda R$ 50 no cofrinho (mesmo gesto da aba Metas). */
  onDepositGoal?: (goalId: number) => void;
  /** log-expense: leva para a aba Transações anotar o gasto. */
  onOpenTransactions?: () => void;
}

/** Saudação proativa: o assistente abre já resumindo o mês com os números da tela. */
function greeting(ui: AiUiContext): string {
  const balance = (ui.monthIncome ?? 0) - (ui.monthExpense ?? 0);
  if (!ui.monthIncome && !ui.monthExpense) return tr(cm.hello);
  const mood = balance >= 0 ? tr(cm.helloLeft, { value: brl(balance) }) : tr(cm.helloShort, { value: brl(-balance) });
  const name = ui.foodLabel ?? tr(aiLocalMsg.foodShort);
  const watch =
    ui.foodLeft != null && ui.foodLeft <= 100
      ? ui.foodLeft > 0
        ? tr(cm.watchLeft, { name, value: brl(ui.foodLeft) })
        : tr(cm.watchOver, { name })
      : '';
  return `${mood}${watch}${tr(cm.howHelp)}`;
}

/** Sugestões de pergunta que fazem sentido com os dados atuais. */
function quickQuestions(ui: AiUiContext): string[] {
  const list: string[] = [];
  if (ui.foodLeft != null) list.push(tr(cm.qPizza));
  if ((ui.goalLeft ?? 0) > 0) list.push(ui.goalTitle ? tr(cm.qGoal, { name: ui.goalTitle }) : tr(cm.qGoalNoName));
  if (ui.subsTotal) list.push(tr(cm.qSubs));
  list.push(tr(cm.qDollar));
  return list.slice(0, 4);
}

/**
 * Assistente do Paggo: botão flutuante no canto que abre o chat.
 * Responde curto, em linguagem simples — sem "CDI", "amortização" ou "fluxo de caixa".
 */
export function AssistantChat({ ui, onDepositGoal, onOpenTransactions }: Props) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  // Rola para a última mensagem quando chega resposta ou abre o painel
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [msgs, thinking, open]);

  const send = async (text: string) => {
    const message = text.trim();
    if (!message || thinking) return;
    setInput('');
    setMsgs((prev) => [...prev, { role: 'user', text: message }]);
    setThinking(true);
    try {
      const history = msgs.slice(-6);
      const res = await sendChat(message, history, ui);
      setMsgs((prev) => [...prev, { role: 'assistant', text: res.reply, actions: res.actions }]);
    } finally {
      setThinking(false);
    }
  };

  const runAction = (action: ChatAction) => {
    if (action.type === 'deposit-goal' && onDepositGoal) {
      onDepositGoal(Number(action.target));
      setMsgs((prev) => [...prev, { role: 'assistant', text: t(cm.deposited) }]);
    } else if (action.type === 'log-expense' && onOpenTransactions) {
      onOpenTransactions();
      setOpen(false);
    }
  };

  return (
    <>
      <button
        type="button"
        className={styles.chatFab}
        onClick={() => setOpen((v) => !v)}
        aria-label={t(open ? cm.close : cm.open)}
        aria-expanded={open}
      >
        {open ? <LuX size={22} /> : <LuBot size={24} />}
      </button>

      {open && (
        <section className={styles.chatPanel} role="dialog" aria-label={t(cm.title)}>
          <header className={styles.chatHead}>
            <span className={styles.chatAvatar} aria-hidden="true"><LuBot size={18} /></span>
            <div>
              <h2>{t(cm.title)}</h2>
              <small>{t(cm.subtitle)}</small>
            </div>
          </header>

          <div ref={listRef} className={styles.chatList} aria-live="polite">
            {msgs.length === 0 && (
              <div className={styles.chatHello}>
                <p className={styles.bubble}>{greeting(ui)}</p>
                <div className={styles.quickList}>
                  {quickQuestions(ui).map((q) => (
                    <button key={q} type="button" className={styles.quickBtn} onClick={() => send(q)}>
                      <LuSparkles size={13} aria-hidden="true" /> {q}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {msgs.map((m, i) => (
              <div key={i}>
                <p className={`${styles.bubble} ${m.role === 'user' ? styles.bubbleUser : ''}`}>
                  {m.text}
                </p>
                {m.actions?.map((a, j) => (
                  <button key={j} type="button" className={styles.actionBtn} onClick={() => runAction(a)}>
                    {a.type === 'deposit-goal' ? <LuTarget size={13} aria-hidden="true" /> : <LuPlus size={13} aria-hidden="true" />}
                    {/* O servidor manda o texto em português; a tela usa o do idioma pelo tipo da ação */}
                    {t(a.type === 'deposit-goal' ? cm.actionDeposit : cm.actionLog)}
                  </button>
                ))}
              </div>
            ))}
            {thinking && (
              <p className={styles.bubbleTyping} aria-label={t(cm.typing)}>
                <span className={styles.dot} />
                <span className={styles.dot} />
                <span className={styles.dot} />
              </p>
            )}
          </div>

          <form
            className={styles.chatForm}
            onSubmit={(e) => {
              e.preventDefault();
              void send(input);
            }}
          >
            <input
              type="text"
              value={input}
              maxLength={300}
              placeholder={t(cm.placeholder)}
              onChange={(e) => setInput(e.target.value)}
              aria-label={t(cm.question)}
            />
            <button type="submit" className={styles.chatSend} disabled={!input.trim() || thinking} aria-label={t(cm.send)}>
              <LuSend size={17} />
            </button>
          </form>
        </section>
      )}
    </>
  );
}
