import { useState, type KeyboardEvent, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { LuBell, LuChevronRight, LuCrown, LuEye, LuLock, LuMoon, LuPencil, LuPlus, LuShield, LuSun, LuTags, LuTrash2, LuWallet } from 'react-icons/lu';
import { useAuth } from '../../context/AuthContext';
import { useFinance } from '../../context/FinanceContext';
import { useTransactions } from '../../context/TransactionsContext';
import { usePrefs } from '../../hooks/usePrefs';
import { useCustomCategories } from '../../hooks/useCategories';
import { isDemoSession } from '../../services/apiClient';
import {
  createCustomCategory,
  deleteCustomCategory,
  updateCustomCategory,
  type CustomCategory,
} from '../../services/categoriesService';
import { customCategoryIcon } from '../../data/customCategoryIcons';
import { CHART_PALETTES, FONT_STEPS, FONT_STEP_NAMES, PALETTE_OPTIONS } from '../../constants/palettes';
import { brl } from '../../utils/format';
import { legalHref } from '../Legal/legalRoute';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { fade } from '../../components/animations/fade';
import { CategoryDialog } from '../../components/categories/CategoryDialog';
import { ProfileDialogs, type ProfileDialog } from '../../components/layout/TopNav/ProfileDialogs';
import { SelectMenu } from '../../components/ui/SelectMenu';
import { withLimit } from '../Transactions/limitUtils';
import { LANGUAGES, setLang, useLang, useT } from '../../i18n';
import { settingsMsg as m } from '../../i18n/messages/settings';
import { customMsg } from '../../i18n/messages/categories';
import { txCommonMsg as tc } from '../../i18n/messages/transactions';
import { commonMsg } from '../../i18n/messages/common';
import st from './Settings.module.css';
import { usePremium } from '../../components/premium/premiumContext';
import { premiumMsg } from '../../i18n/messages/premium';
import {
  CHART_MONTHS,
  FREE_CATEGORY_LIMITS,
  FREE_CUSTOM_CATEGORIES,
  FREE_GOALS,
  FREE_SUBSCRIPTIONS,
  premiumPrice,
  userPlan,
} from '../../data/plans';
import { dayMonthFromIso } from '../../utils/dates';

/** Título de cada cartão: ícone, nome e uma linha explicando para que serve. */
function CardHead({ icon, title, text, id }: { icon: ReactNode; title: string; text: string; id: string }) {
  return (
    <header className={st.cardHead}>
      <span className={st.cardIcon} aria-hidden="true">
        {icon}
      </span>
      <div>
        <h2 id={id}>{title}</h2>
        <span>{text}</span>
      </div>
    </header>
  );
}

/** Uma linha do cartão: nome e explicação à esquerda, controle à direita (desce no celular). */
function Row({ label, text, labelId, children }: { label: string; text?: string; labelId?: string; children?: ReactNode }) {
  return (
    <div className={st.row}>
      <div className={st.rowText}>
        <strong id={labelId}>{label}</strong>
        {text && <span>{text}</span>}
      </div>
      {children && <div className={st.rowControl}>{children}</div>}
    </div>
  );
}

/** Linha que abre algo (janela ou página): o texto todo é o botão. */
function LinkRow({ label, text, danger, onClick, href }: { label: string; text?: string; danger?: boolean; onClick?: () => void; href?: string }) {
  const content = (
    <>
      <span className={st.rowText}>
        <strong className={danger ? st.danger : ''}>{label}</strong>
        {text && <span>{text}</span>}
      </span>
      <LuChevronRight size={18} aria-hidden="true" className={st.chevron} />
    </>
  );
  return href ? (
    <a className={st.linkRow} href={href}>
      {content}
    </a>
  ) : (
    <button type="button" className={st.linkRow} onClick={onClick}>
      {content}
    </button>
  );
}

/**
 * Setas do teclado movem entre as opções de um grupo e já escolhem (padrão de "radio" que
 * leitores de tela anunciam). Só a opção marcada entra no Tab, para o Tab pular o grupo.
 */
function onRadioKeys(e: KeyboardEvent<HTMLDivElement>) {
  const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
  if (!step) return;
  const radios = [...e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]')];
  const i = radios.indexOf(document.activeElement as HTMLButtonElement);
  if (i < 0) return;
  e.preventDefault();
  const next = radios[(i + step + radios.length) % radios.length];
  next.focus();
  next.click();
}

/**
 * Configurações (#12): junta o que antes ficava espalhado no topo (menu de acessibilidade, tema e
 * menu do perfil). Abre pela engrenagem do topo e pelo item "Configurações" do perfil.
 * Acessibilidade é grátis para todos. Renda, senha, WhatsApp e excluir conta usam as mesmas janelas
 * do menu do perfil.
 */
export function SettingsPage({ dark, onToggleTheme }: { dark: boolean; onToggleTheme: () => void }) {
  const { user, logout, saveEmailReminders, cancelPremium } = useAuth();
  const { prefs, updatePrefs } = usePrefs();
  const [dialog, setDialog] = useState<ProfileDialog>(null);
  // Lembretes por e-mail (#13): sem o campo = ligados
  const emailOn = user?.emailReminders !== false;
  const [emailBusy, setEmailBusy] = useState(false);
  const [emailError, setEmailError] = useState(false);
  // Meu plano (#23): data da renovação ou do fim do Premium, e o cancelamento
  const planDate = dayMonthFromIso(user?.premiumRenewsAt);
  const renewing = user?.premiumAutoRenew === true;
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelBusy, setCancelBusy] = useState(false);
  const [cancelError, setCancelError] = useState(false);
  const openCancel = () => {
    setCancelError(false);
    setCancelOpen(true);
  };
  const confirmCancel = async () => {
    setCancelBusy(true);
    setCancelError(false);
    try {
      await cancelPremium();
      setCancelOpen(false);
      // O botão "Cancelar assinatura" some: o foco vai para o título do cartão, que já mostra a nova situação
      requestAnimationFrame(() => {
        const head = document.getElementById('cfg-plano');
        head?.setAttribute('tabindex', '-1');
        head?.focus();
      });
    } catch {
      setCancelError(true);
    } finally {
      setCancelBusy(false);
    }
  };
  const toggleEmail = async () => {
    setEmailBusy(true);
    setEmailError(false);
    try {
      await saveEmailReminders(!emailOn);
    } catch {
      setEmailError(true);
    } finally {
      setEmailBusy(false);
    }
  };
  // A conta demo é compartilhada com a banca: não troca senha, WhatsApp nem é excluída
  const demo = isDemoSession();
  const maxStep = FONT_STEPS.length - 1;
  const profile = user?.profile;
  const t = useT();
  const lang = useLang();
  const openPremium = usePremium();
  const premium = userPlan(user) === 'premium';

  // Minhas categorias (#24): criadas pelo "+ Criar" do "Em quê?" — aqui editam e se apagam
  const customs = useCustomCategories();
  const { transactions, updateTransaction, refreshRemote } = useTransactions();
  const { categoryBudgets, saveCategoryBudgets } = useFinance();
  const [catDialog, setCatDialog] = useState<CustomCategory | 'new' | null>(null);
  const [catDelete, setCatDelete] = useState<CustomCategory | null>(null);
  const [catBusy, setCatBusy] = useState(false);
  const [catError, setCatError] = useState('');
  const customsFull = !premium && customs.length >= FREE_CUSTOM_CATEGORIES;

  const saveCategory = async (name: string, icon: string) => {
    setCatBusy(true);
    setCatError('');
    try {
      if (catDialog === 'new') await createCustomCategory(user, name, icon);
      else if (catDialog) await updateCustomCategory(user, catDialog, { name, icon });
      setCatDialog(null);
    } catch (err) {
      setCatError(err instanceof Error ? err.message : '');
    } finally {
      setCatBusy(false);
    }
  };

  const removeCategory = async (cat: CustomCategory) => {
    setCatBusy(true);
    setCatError('');
    try {
      await deleteCustomCategory(user, cat);
      // O servidor já passou os gastos para "Outros" e apagou o limite — espelha no estado local
      for (const tx of transactions.filter((t) => t.category === cat.slug)) {
        updateTransaction(tx.id, { ...tx, category: 'outros' });
      }
      saveCategoryBudgets(withLimit(categoryBudgets, cat.slug, 0));
      refreshRemote();
      setCatDelete(null);
    } catch (err) {
      setCatError(err instanceof Error ? err.message : '');
    } finally {
      setCatBusy(false);
    }
  };

  return (
    <main className={st.page}>
      <motion.section {...fade(0)} className={st.head}>
        <h1 className={st.title}>{t(m.title)}</h1>
        <p className={st.subtitle}>{t(m.subtitle)}</p>
      </motion.section>

      <div className={st.grid}>
        {/* Aparência e leitura */}
        <motion.section {...fade(1)} className={st.card} aria-labelledby="cfg-aparencia">
          <CardHead id="cfg-aparencia" icon={<LuEye size={18} />} title={t(m.look)} text={t(m.lookText)} />

          <Row label={t(m.theme)} text={t(m.themeText)} labelId="cfg-tema">
            <div className={st.seg} role="radiogroup" aria-labelledby="cfg-tema" onKeyDown={onRadioKeys}>
              {[false, true].map((isDark) => (
                <button
                  key={String(isDark)}
                  type="button"
                  role="radio"
                  aria-checked={dark === isDark}
                  tabIndex={dark === isDark ? 0 : -1}
                  className={dark === isDark ? st.segOn : ''}
                  onClick={() => dark !== isDark && onToggleTheme()}
                >
                  {isDark ? <LuMoon size={16} aria-hidden="true" /> : <LuSun size={16} aria-hidden="true" />}
                  {t(isDark ? m.dark : m.light)}
                </button>
              ))}
            </div>
          </Row>

          <Row label={t(m.fontSize)} text={t(m.fontSizeText)} labelId="cfg-letra">
            <div className={st.stepper} role="group" aria-labelledby="cfg-letra">
              <Button
                variant="secondary"
                className={st.stepBtn}
                disabled={prefs.fontStep <= 0}
                onClick={() => updatePrefs({ fontStep: Math.max(0, prefs.fontStep - 1) })}
                aria-label={t(m.fontDown)}
              >
                A−
              </Button>
              <b aria-live="polite">{t(FONT_STEP_NAMES[prefs.fontStep] ?? FONT_STEP_NAMES[1])}</b>
              <Button
                variant="secondary"
                className={st.stepBtn}
                disabled={prefs.fontStep >= maxStep}
                onClick={() => updatePrefs({ fontStep: Math.min(maxStep, prefs.fontStep + 1) })}
                aria-label={t(m.fontUp)}
              >
                A+
              </Button>
            </div>
          </Row>

          <div className={st.block}>
            <strong id="cfg-tipo">{t(m.fontType)}</strong>
            <div className={st.choices} role="radiogroup" aria-labelledby="cfg-tipo" onKeyDown={onRadioKeys}>
              {[false, true].map((readable) => (
                <button
                  key={String(readable)}
                  type="button"
                  role="radio"
                  aria-checked={prefs.readable === readable}
                  tabIndex={prefs.readable === readable ? 0 : -1}
                  className={`${st.choice} ${prefs.readable === readable ? st.choiceOn : ''}`}
                  onClick={() => updatePrefs({ readable })}
                >
                  <strong className={readable ? st.lexend : ''}>{t(readable ? m.fontReadable : m.fontDefault)}</strong>
                  <span>{t(readable ? m.fontReadableText : m.fontDefaultText)}</span>
                </button>
              ))}
            </div>
          </div>

          <div className={st.block}>
            <strong id="cfg-cores">{t(m.colors)}</strong>
            <span className={st.blockText}>{t(m.colorsText)}</span>
            <div className={`${st.choices} ${st.palettes}`} role="radiogroup" aria-labelledby="cfg-cores" onKeyDown={onRadioKeys}>
              {PALETTE_OPTIONS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={prefs.palette === p.id}
                  tabIndex={prefs.palette === p.id ? 0 : -1}
                  className={`${st.choice} ${prefs.palette === p.id ? st.choiceOn : ''}`}
                  onClick={() => updatePrefs({ palette: p.id })}
                >
                  <span className={st.swatch} aria-hidden="true">
                    {CHART_PALETTES[p.id][dark ? 'dark' : 'light'].slice(0, 3).map((c) => (
                      <i key={c} style={{ background: c }} />
                    ))}
                  </span>
                  <strong>{t(p.name)}</strong>
                  <span>{t(p.hint)}</span>
                </button>
              ))}
            </div>
          </div>

          <Row label={t(m.language)} labelId="cfg-idioma">
            <SelectMenu
              label={t(m.language)}
              hideLabel
              value={lang}
              options={LANGUAGES.map((l) => ({ id: l.id, label: l.name }))}
              onChange={setLang}
            />
          </Row>
        </motion.section>

        <div className={st.column}>
          {/* Meu plano: grátis ou Premium (#23) */}
          <motion.section {...fade(2)} className={st.card} aria-labelledby="cfg-plano">
            <CardHead
              id="cfg-plano"
              icon={<LuCrown size={18} />}
              title={t(premiumMsg.myPlan)}
              text={t(premium ? premiumMsg.myPlanPremium : premiumMsg.myPlanFree)}
            />
            {premium && renewing ? (
              <Row
                label={t(premiumMsg.premiumRow, { price: premiumPrice() })}
                text={planDate ? t(premiumMsg.renews, { date: planDate }) : t(premiumMsg.premiumRowText)}
              >
                <Button variant="secondary" onClick={openCancel}>
                  {t(premiumMsg.cancel)}
                </Button>
              </Row>
            ) : premium ? (
              <Row
                label={t(premiumMsg.premiumRow, { price: premiumPrice() })}
                text={planDate ? t(premiumMsg.ends, { date: planDate }) : t(premiumMsg.premiumRowText)}
              />
            ) : (
              <Row
                label={t(premiumMsg.free)}
                text={t(premiumMsg.freeRowText, {
                  limits: FREE_CATEGORY_LIMITS,
                  subs: FREE_SUBSCRIPTIONS,
                  goals: FREE_GOALS,
                  months: CHART_MONTHS.free,
                })}
              >
                <Button variant="primary" onClick={() => openPremium()}>
                  <LuCrown size={16} aria-hidden="true" /> {t(premiumMsg.seePremium)}
                </Button>
              </Row>
            )}
          </motion.section>

          {/* Meu dinheiro */}
          <motion.section {...fade(3)} className={st.card} aria-labelledby="cfg-dinheiro">
            <CardHead
              id="cfg-dinheiro"
              icon={<LuWallet size={18} />}
              title={t(m.money)}
              text={t(m.moneyText)}
            />
            <Row label={t(m.salary)} text={t(m.salaryText)}>
              <b className={st.money}>{brl(profile?.salary ?? 0)}</b>
              <Button variant="secondary" onClick={() => setDialog('income')} aria-label={t(m.changeSalary)}>
                {t(m.change)}
              </Button>
            </Row>
            <Row label={t(m.extra)} text={t(m.extraText)}>
              <b className={st.money}>{brl(profile?.extraIncome ?? 0)}</b>
              <Button variant="secondary" onClick={() => setDialog('income')} aria-label={t(m.changeExtra)}>
                {t(m.change)}
              </Button>
            </Row>
          </motion.section>

          {/* Minhas categorias (#24): as criadas no "+ Criar" do "Em quê?" — aqui editam e se apagam */}
          <motion.section {...fade(4)} className={st.card} aria-labelledby="cfg-categorias">
            <CardHead
              id="cfg-categorias"
              icon={<LuTags size={18} />}
              title={t(m.myCategories)}
              text={t(m.myCategoriesText)}
            />
            {customs.length === 0 && <p className={st.blockText}>{t(customMsg.empty)}</p>}
            {customs.map((c) => {
              const Icon = customCategoryIcon(c.icon);
              return (
                <div className={st.row} key={c.id}>
                  <div className={st.rowText}>
                    <strong className={st.catName}>
                      <span className={st.catDot} style={{ background: `${c.color}22`, color: c.color }} aria-hidden="true">
                        <Icon size={15} />
                      </span>
                      {c.name}
                    </strong>
                  </div>
                  <div className={st.rowControl}>
                    <Button
                      variant="secondary"
                      size="sm"
                      aria-label={t(m.editCategory, { name: c.name })}
                      onClick={() => {
                        setCatError('');
                        setCatDialog(c);
                      }}
                    >
                      <LuPencil size={15} aria-hidden="true" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      aria-label={t(m.removeCategory, { name: c.name })}
                      onClick={() => {
                        setCatError('');
                        setCatDelete(c);
                      }}
                    >
                      <LuTrash2 size={15} aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              );
            })}
            <div className={st.row}>
              <div className={st.rowText}>
                {!premium && (
                  <span>{t(customMsg.limitHint, { used: customs.length, max: FREE_CUSTOM_CATEGORIES })}</span>
                )}
              </div>
              <div className={st.rowControl}>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setCatError('');
                    if (customsFull) openPremium({ msg: premiumMsg.reasonCategories, vars: { n: FREE_CUSTOM_CATEGORIES } });
                    else setCatDialog('new');
                  }}
                >
                  <LuPlus size={15} aria-hidden="true" /> {t(m.newCategory)}
                </Button>
              </div>
            </div>
          </motion.section>

          {/* Avisos */}
          {!demo && (
            <motion.section {...fade(5)} className={st.card} aria-labelledby="cfg-avisos">
              <CardHead id="cfg-avisos" icon={<LuBell size={18} />} title={t(m.alerts)} text={t(m.alertsText)} />
              <Row
                label={t(m.whatsapp)}
                text={user?.hasPhone ? t(m.whatsappOnText, { phone: user.phoneMasked ?? '' }) : t(m.whatsappOffText)}
              >
                <span className={`${st.status} ${user?.hasPhone ? st.statusOn : ''}`}>{t(user?.hasPhone ? m.on : m.off)}</span>
                <Button variant="secondary" onClick={() => setDialog('whatsapp')}>
                  {t(user?.hasPhone ? m.swap : m.turnOn)}
                </Button>
              </Row>
              <Row
                label={t(m.emailReminders)}
                text={t(emailOn ? m.emailRemindersOnText : m.emailRemindersOffText)}
              >
                <span className={`${st.status} ${emailOn ? st.statusOn : ''}`}>{t(emailOn ? m.on : m.off)}</span>
                <Button variant="secondary" onClick={toggleEmail} disabled={emailBusy} aria-busy={emailBusy || undefined}>
                  {t(emailOn ? m.turnOff : m.turnOn)}
                </Button>
              </Row>
              {emailError && (
                <p className={st.danger} role="alert">
                  {t(m.emailRemindersError)}
                </p>
              )}
            </motion.section>
          )}

          {/* Conta e segurança */}
          <motion.section {...fade(6)} className={st.card} aria-labelledby="cfg-conta">
            <CardHead id="cfg-conta" icon={<LuLock size={18} />} title={t(m.account)} text={user?.email ?? ''} />
            {!demo && <LinkRow label={t(m.changePassword)} onClick={() => setDialog('password')} />}
            <LinkRow label={t(m.logout)} onClick={logout} />
            {!demo && (
              <LinkRow label={t(m.deleteAccount)} text={t(m.deleteAccountText)} danger onClick={() => setDialog('delete')} />
            )}
          </motion.section>

          {/* Privacidade */}
          <motion.section {...fade(7)} className={st.card} aria-labelledby="cfg-privacidade">
            <CardHead id="cfg-privacidade" icon={<LuShield size={18} />} title={t(m.privacy)} text={t(m.privacyText)} />
            <LinkRow label={t(commonMsg.termsOfUse)} href={legalHref('termos')} />
            <LinkRow label={t(commonMsg.privacyPolicy)} href={legalHref('privacidade')} />
          </motion.section>
        </div>
      </div>

      <ProfileDialogs open={dialog} onClose={() => setDialog(null)} />

      {catDialog && (
        <CategoryDialog
          editing={catDialog === 'new' ? undefined : catDialog}
          busy={catBusy}
          error={catError}
          onClose={() => setCatDialog(null)}
          onSubmit={saveCategory}
        />
      )}

      {catDelete && (
        <Modal
          role="alertdialog"
          size="sm"
          title={t(customMsg.deleteTitle, { name: catDelete.name })}
          onClose={() => setCatDelete(null)}
        >
          <p className={st.blockText}>{t(customMsg.deleteText)}</p>
          {catError && (
            <p className={st.danger} role="alert">
              {catError}
            </p>
          )}
          <div className={st.rowControl} style={{ justifyContent: 'flex-end', display: 'flex', gap: '0.6em' }}>
            <Button variant="ghost" onClick={() => setCatDelete(null)}>
              {t(tc.cancel)}
            </Button>
            <Button variant="danger" disabled={catBusy} onClick={() => removeCategory(catDelete)}>
              {t(customMsg.deleteAction)}
            </Button>
          </div>
        </Modal>
      )}

      {cancelOpen && (
        <Modal role="alertdialog" size="sm" title={t(premiumMsg.cancelTitle)} onClose={() => setCancelOpen(false)}>
          <p className={st.blockText}>
            {planDate ? t(premiumMsg.cancelText, { date: planDate }) : t(premiumMsg.cancelTextNoDate)}
          </p>
          {cancelError && (
            <p className={st.danger} role="alert">
              {t(premiumMsg.cancelError)}
            </p>
          )}
          <div className={st.dialogActions}>
            <Button variant="secondary" onClick={() => setCancelOpen(false)} data-autofocus>
              {t(premiumMsg.keep)}
            </Button>
            <Button variant="danger" onClick={confirmCancel} disabled={cancelBusy} aria-busy={cancelBusy || undefined}>
              {t(cancelBusy ? premiumMsg.cancelling : premiumMsg.cancel)}
            </Button>
          </div>
        </Modal>
      )}
    </main>
  );
}
