import { useState } from 'react';
import { LuCheck, LuTrash2 } from 'react-icons/lu';
import { useAuth } from '../../../context/AuthContext';
import { activeProfile } from '../../../data/defaultFinancialProfile';
import { deleteAccountRemote, forgotPasswordRemote, resetPasswordRemote } from '../../../services/authService';
import { Modal } from '../../ui/Modal';
import { AmountField } from '../../ui/AmountField';
import txStyles from '../../../pages/Transactions/Transactions.module.css';
import { Button } from '../../ui/Button';
import { useT } from '../../../i18n';
import { Rich } from '../../../i18n/Rich';
import { profileMsg as m } from '../../../i18n/messages/assistant';

export type ProfileDialog = 'income' | 'password' | 'delete' | 'whatsapp' | null;

/**
 * Janelas do menu do perfil (topo): mudar a renda do mês, trocar a senha e excluir a conta.
 * Substituem o `window.confirm` do navegador, que alguns navegadores bloqueiam e que destoa do app.
 */
export function ProfileDialogs({ open, onClose }: { open: ProfileDialog; onClose: () => void }) {
  if (open === 'income') return <IncomeDialog onClose={onClose} />;
  if (open === 'password') return <PasswordDialog onClose={onClose} />;
  if (open === 'delete') return <DeleteDialog onClose={onClose} />;
  if (open === 'whatsapp') return <WhatsAppDialog onClose={onClose} />;
  return null;
}

/** Renda do perfil (salário + extras): usada nos limites sugeridos, no plano da IA e nos próximos meses. */
function IncomeDialog({ onClose }: { onClose: () => void }) {
  const t = useT();
  const { user, saveFinancialProfile } = useAuth();
  const profile = activeProfile(user);
  const [salary, setSalary] = useState(Math.round(profile.salary * 100));
  const [extra, setExtra] = useState(Math.round(profile.extraIncome * 100));
  const [tried, setTried] = useState(false);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (salary + extra <= 0) return;
    void saveFinancialProfile({ ...profile, salary: salary / 100, extraIncome: extra / 100 });
    onClose();
  };

  return (
    <Modal title={t(m.income)} onClose={onClose} size="sm">
      <form onSubmit={save} noValidate>
        <AmountField id="profile-salary" label={t(m.salary)} cents={salary} onCentsChange={setSalary} />
        <div style={{ height: '0.75em' }} />
        <AmountField id="profile-extra" label={t(m.extra)} cents={extra} onCentsChange={setExtra} />
        {tried && salary + extra <= 0 && (
          <p className={txStyles.errorText} role="alert">
            {t(m.incomeError)}
          </p>
        )}
        <p style={{ fontSize: '0.9em', opacity: 0.8, margin: '0.9em 0' }}>
          {t(m.incomeNote)}
        </p>
        <div className={txStyles.formActions}>
          <Button variant="ghost" onClick={onClose}>
            {t(m.cancel)}
          </Button>
          <Button variant="primary" type="submit">
            <LuCheck size={18} /> {t(m.saveIncome)}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

/** Nova senha: pede o link de redefinição e, em desenvolvimento (sem e-mail configurado), já aplica. */
function PasswordDialog({ onClose }: { onClose: () => void }) {
  const t = useT();
  const { user } = useAuth();
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const strong = password.length >= 8 && /[a-z]/i.test(password) && /\d/.test(password);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!strong) return setMsg({ ok: false, text: t(m.weak) });
    if (password !== repeat) return setMsg({ ok: false, text: t(m.different) });
    setBusy(true);
    try {
      const token = await forgotPasswordRemote(user.email);
      if (token) {
        await resetPasswordRemote(token, password);
        setMsg({ ok: true, text: t(m.changed) });
      } else {
        setMsg({ ok: true, text: t(m.linkSent, { email: user.email }) });
      }
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : t(m.passwordFailed) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={t(m.password)} onClose={onClose} size="sm">
      {user?.provider === 'google' ? (
        <p>{t(m.googleUser)}</p>
      ) : (
        <form onSubmit={save} noValidate style={{ display: 'grid', gap: '0.75em' }}>
          <label className={txStyles.metaField}>
            {t(m.newPassword)}
            <input type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </label>
          <label className={txStyles.metaField}>
            {t(m.repeatPassword)}
            <input type="password" autoComplete="new-password" value={repeat} onChange={(e) => setRepeat(e.target.value)} />
          </label>
          {msg && (
            <p className={msg.ok ? undefined : txStyles.errorText} role={msg.ok ? 'status' : 'alert'}>
              {msg.text}
            </p>
          )}
          <div className={txStyles.formActions}>
            <Button variant="ghost" onClick={onClose}>
              {t(msg?.ok ? m.close : m.cancel)}
            </Button>
            {!msg?.ok && (
              <Button variant="primary" type="submit" disabled={busy}>
                <LuCheck size={18} /> {t(m.password)}
              </Button>
            )}
          </div>
        </form>
      )}
    </Modal>
  );
}

/**
 * WhatsApp dos lembretes: número com DDD para receber os avisos de boletos
 * (diários, automáticos) e de metas (botão "Criar lembrete" do Dashboard).
 * O número fica criptografado no servidor; aqui só aparece mascarado.
 */
function WhatsAppDialog({ onClose }: { onClose: () => void }) {
  const t = useT();
  const { user, saveWhatsAppPhone, verifyWhatsAppCode } = useAuth();
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [devCode, setDevCode] = useState<string | null>(null);
  const [awaitingCode, setAwaitingCode] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const trimmed = phone.trim();
      // Campo vazio = remover o número e desligar os lembretes.
      const result = await saveWhatsAppPhone(trimmed);
      if (!trimmed) {
        setMsg({ ok: true, text: t(m.removed) });
        setPhone('');
      } else if (result.pendingVerification) {
        setAwaitingCode(true);
        setDevCode(result.devCode ?? null);
      } else {
        setMsg({ ok: true, text: t(m.saved) });
      }
    } catch (err) {
      setMsg({
        ok: false,
        text: err instanceof Error ? err.message : t(m.saveFailed),
      });
    } finally {
      setBusy(false);
    }
  };

  const confirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      await verifyWhatsAppCode(code.trim());
      setMsg({ ok: true, text: t(m.confirmed) });
      setAwaitingCode(false);
      setPhone('');
      setCode('');
    } catch (err) {
      setMsg({
        ok: false,
        text: err instanceof Error ? err.message : t(m.confirmFailed),
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={t(m.whatsapp)} onClose={onClose} size="sm">
      {awaitingCode ? (
        <form onSubmit={confirm} noValidate style={{ display: 'grid', gap: '0.75em' }}>
          <p style={{ fontSize: '0.9em', opacity: 0.85, margin: 0 }}>
            {t(m.codeSent)}
            {devCode ? t(m.testCode, { code: devCode }) : ''}
          </p>
          <label className={txStyles.metaField}>
            {t(m.code)}
            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="123456"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
          </label>
          {msg && (
            <p className={txStyles.errorText} role="alert">
              {msg.text}
            </p>
          )}
          <div className={txStyles.formActions}>
            <Button variant="ghost" onClick={() => setAwaitingCode(false)}>
              {t(m.back)}
            </Button>
            <Button variant="primary" type="submit" disabled={busy || code.trim().length < 6}>
              <LuCheck size={18} /> {t(busy ? m.confirming : m.confirmNumber)}
            </Button>
          </div>
        </form>
      ) : (
        <form onSubmit={save} noValidate style={{ display: 'grid', gap: '0.75em' }}>
          <p style={{ fontSize: '0.9em', opacity: 0.85, margin: 0 }}>
            {user?.phoneMasked
              ? t(m.current, { phone: user.phoneMasked })
              : t(m.intro)}
          </p>
          <label className={txStyles.metaField}>
            {t(m.phone)}
            <input
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="(11) 99999-8888"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </label>
          {msg && (
            <p className={msg.ok ? undefined : txStyles.errorText} role={msg.ok ? 'status' : 'alert'}>
              {msg.text}
            </p>
          )}
          <p style={{ fontSize: '0.8em', opacity: 0.7, margin: 0 }}>
            {t(m.privacy)}
          </p>
          <div className={txStyles.formActions}>
            <Button variant="ghost" onClick={onClose}>
              {t(msg?.ok ? m.close : m.cancel)}
            </Button>
            {!msg?.ok && (
              <Button variant="primary" type="submit" disabled={busy}>
                <LuCheck size={18} /> {t(busy ? m.saving : m.saveWhatsapp)}
              </Button>
            )}
          </div>
        </form>
      )}
    </Modal>
  );
}

/**
 * Excluir a conta (LGPD): confirmação dentro do app — conta com senha pede a senha,
 * conta Google pede o próprio e-mail. Se a exclusão falhar, o erro aparece aqui
 * e a pessoa continua logada (não fica a impressão de que apagou sem apagar).
 */
function DeleteDialog({ onClose }: { onClose: () => void }) {
  const t = useT();
  const { user, logout } = useAuth();
  const isGoogle = user?.provider === 'google';
  const [secret, setSecret] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const confirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      await deleteAccountRemote(isGoogle ? { email: secret.trim() } : { password: secret });
      logout();
    } catch (err) {
      setMsg({
        ok: false,
        text: err instanceof Error ? err.message : t(m.deleteFailed),
      });
      setBusy(false);
    }
  };

  return (
    <Modal title={t(m.delete)} onClose={onClose} role="alertdialog" size="sm">
      <form onSubmit={confirm} noValidate style={{ display: 'grid', gap: '0.75em' }}>
        <p style={{ margin: 0 }}>
          <Rich msg={m.deleteText} tags={{ b: (x) => <b>{x}</b> }} />
        </p>
        <label className={txStyles.metaField}>
          {isGoogle ? t(m.typeEmail, { email: user?.email ?? '' }) : t(m.typePassword)}
          <input
            type={isGoogle ? 'email' : 'password'}
            autoComplete={isGoogle ? 'email' : 'current-password'}
            value={secret}
            onChange={(e) => setSecret(e.target.value)}
          />
        </label>
        {msg && (
          <p className={txStyles.errorText} role="alert">
            {msg.text}
          </p>
        )}
        <div className={txStyles.formActions}>
          <Button variant="ghost" onClick={onClose}>
            {t(m.keep)}
          </Button>
          <Button variant="danger" type="submit" disabled={busy || !secret.trim()}>
            <LuTrash2 size={17} /> {t(busy ? m.deleting : m.yesDelete)}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
